# Expense Tracker — Full-Stack Monorepo

A clean, security-first full-stack Expense Tracker built with a **Laravel REST API** (`backend/`) and a **React + TypeScript + Zustand** frontend (`frontend/`).

## Repository Structure

```text
.
├── backend/    # Laravel REST API (Sanctum, Form Requests, Resources, Rate Limiting, Feature Tests)
├── frontend/   # React + Vite + TypeScript + Tailwind CSS + Zustand + Axios + React Router
├── .gitignore
└── README.md
```

---

## Prerequisites

- **PHP** 8.3+ with `pdo_sqlite` (or MySQL/PostgreSQL), `mbstring`, `openssl`, `tokenizer`, `xml`, `curl`, `zip`
- **Composer** 2.x
- **Node.js** 20+ (tested on v22) and **npm** 10+

---

## 1. Backend Setup & Run (`backend/`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan serve
```

The API runs by default at `http://127.0.0.1:8000` (base URL: `http://127.0.0.1:8000/api`).

### Run Backend Tests

```bash
cd backend
php artisan test
```

### API Endpoints (Strict Scope)

All responses follow a unified JSON contract:
- **Success:** `{"success": true, "message": "...", "data": ...}`
- **Error:** `{"success": false, "message": "...", "errors": {...}}`

| Method | Endpoint | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | Public | `5/min` per email+IP | Authenticates user, returns Sanctum Bearer token & user |
| `GET` | `/api/expenses` | `auth:sanctum` | — | Lists authenticated user's expenses ordered by latest `date` |
| `POST` | `/api/expenses` | `auth:sanctum` | — | Creates an expense strictly scoped to authenticated user |
| `POST` | `/api/logout` | `auth:sanctum` | — | Revokes the current Sanctum personal access token |

---

## 2. Frontend Setup & Run (`frontend/`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`. Ensure `frontend/.env` points to your running Laravel backend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

### Production Type-Check & Build

```bash
cd frontend
npm run build
```

---

## 3. Seeded Test User Credentials

Running `php artisan migrate --seed` seeds two isolated users with realistic expenses so you can verify multi-tenant data isolation immediately:

| Name | Email | Password | Seeded Expenses |
| :--- | :--- | :--- | :--- |
| Alex Morgan | `user1@example.com` | `password123` | 5 expenses |
| Jordan Lee | `user2@example.com` | `password123` | 4 expenses |

---

## 4. Auth Token Storage in React & Security Trade-Offs

### Where the Token Is Stored
The Laravel Sanctum personal access token and serialized user summary are persisted in **`localStorage`** (under `expense_tracker_auth`) and hydrated into Zustand's `useAuthStore` on startup. The Axios request interceptor in `frontend/src/services/api.ts` reads `useAuthStore.getState().token` and attaches it as `Authorization: Bearer <token>` on every API request.

### Why This Approach Was Chosen
- **Cross-Origin API Simplicity:** Works seamlessly between decoupled origins (`localhost:5173` -> `127.0.0.1:8000`) without requiring shared parent domains, `SameSite=None; Secure` HTTPS cookie configuration, or CSRF cookie preflight flows.
- **Session Persistence Across Refreshes:** Unlike pure in-memory storage (which logs users out on every page reload), `localStorage` preserves the session across refreshes and tabs while remaining easy to revoke on logout (`POST /api/logout` + `clearAuth()`) or global `401` interception.
- **Zero CSRF Exposure:** Because the browser never sends `Authorization` headers automatically on cross-site requests, Bearer tokens are inherently immune to Cross-Site Request Forgery (CSRF).

### Security Trade-Offs
- **XSS Risk:** Any JavaScript running on the page can read `localStorage`. If an XSS vulnerability exists (e.g., via unsafe HTML injection or a compromised third-party script), an attacker could exfiltrate the Bearer token.
  - *Mitigations in this codebase:* React escapes all rendered text by default (zero `dangerouslySetInnerHTML`), strict TypeScript typing, explicit token revocation on logout (`currentAccessToken()->delete()`), and minimal dependencies.
- **Production Alternative (`HttpOnly` Cookies):** For high-security same-site SPAs hosted under the same root domain (e.g., `app.example.com` + `api.example.com`), Sanctum's stateful cookie authentication (`HttpOnly`, `Secure`, `SameSite=Lax`) eliminates JavaScript token access entirely—trading away stateless Bearer simplicity in exchange for CSRF protection (`X-XSRF-TOKEN`) and tighter domain/TLS requirements.

---

## 5. Why Zustand Was Chosen for State Management

1. **Non-React Access Inside Axios Interceptors:** The single biggest architectural advantage in an API-driven SPA is `useAuthStore.getState()`. Both the Axios request interceptor (attaching the Bearer token) and the `401` response interceptor (calling `clearAuth()` and resetting `useExpenseStore`) read and mutate store state directly outside the React component tree—impossible with React Context without awkward callback registration or module-level mutable hacks.
2. **Fine-Grained Subscriptions Without Re-Render Cascades:** Unlike React Context (where updating any field re-renders every consumer under the provider), Zustand selectors (`useExpenseStore((s) => s.expenses)`) subscribe components strictly to the slices they render.
3. **Minimal Boilerplate & Strong TypeScript Inference:** Compared to Redux Toolkit (slices, store configuration, provider wrappers, dispatch typing), Zustand gives clean, collocated async actions (`login`, `logout`, `fetchExpenses`, `addExpense`) in ~50 lines with zero `<Provider>` nesting and first-class TypeScript support.

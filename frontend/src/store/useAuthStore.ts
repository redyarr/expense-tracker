import { create } from 'zustand';
import { authService } from '../services/authService';
import type { LoginPayload, User } from '../types/auth';

const STORAGE_KEY = 'expense_tracker_auth';

interface StoredAuth {
  token: string;
  user: User;
}

function loadStoredAuth(): { token: string | null; user: User | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { token: null, user: null };
    }

    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (
      typeof parsed.token === 'string' &&
      parsed.token.length > 0 &&
      parsed.user &&
      typeof parsed.user.id === 'number' &&
      typeof parsed.user.email === 'string'
    ) {
      return { token: parsed.token, user: parsed.user };
    }
  } catch {
    // Ignore corrupted storage entries and start unauthenticated.
  }

  window.localStorage.removeItem(STORAGE_KEY);
  return { token: null, user: null };
}

function persistAuth(token: string, user: User): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
}

function removeStoredAuth(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoggingOut: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  clearAuth: () => void;
}

const initialAuth = loadStoredAuth();

export const useAuthStore = create<AuthState>((set) => ({
  token: initialAuth.token,
  user: initialAuth.user,
  isLoggingOut: false,

  async login(payload: LoginPayload): Promise<void> {
    const { token, user } = await authService.login(payload);
    persistAuth(token, user);
    set({ token, user });
  },

  async logout(): Promise<void> {
    set({ isLoggingOut: true });
    try {
      await authService.logout();
    } catch {
      // Clear local session even if the token is already expired or unreachable.
    } finally {
      removeStoredAuth();
      set({ token: null, user: null, isLoggingOut: false });
    }
  },

  clearAuth(): void {
    removeStoredAuth();
    set({ token: null, user: null, isLoggingOut: false });
  },
}));

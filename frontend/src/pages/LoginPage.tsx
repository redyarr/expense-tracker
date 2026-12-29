import { useState, type FormEvent } from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { parseApiError } from '../utils/apiErrors';

export function LoginPage() {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState<{
    status: number | null;
    message: string;
  } | null>(null);

  if (token) {
    return <Navigate to="/expenses" replace />;
  }

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setBannerError(null);
    setIsSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      navigate('/expenses', { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);

      if (parsed.status === 422 && Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      } else {
        setBannerError({
          status: parsed.status,
          message: parsed.message,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRateLimited = bannerError?.status === 429;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-widest text-slate-500 uppercase">
            Personal Ledger
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Expense Tracker
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to view your ledger and record new expenses.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-7">
          {bannerError && (
            <div
              role="alert"
              id="login-error-banner"
              className={`mb-5 flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm ${
                isRateLimited
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {isRateLimited ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="font-medium">
                  {isRateLimited ? 'Too many attempts' : 'Authentication failed'}
                </p>
                <p className="mt-0.5 text-xs opacity-90">{bannerError.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-slate-700"
              >
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="user1@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                  fieldErrors.email
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                }`}
              />
              {fieldErrors.email && (
                <p id="login-email-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                  fieldErrors.password
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                }`}
              />
              {fieldErrors.password && (
                <p id="login-password-error" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

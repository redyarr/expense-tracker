import { AlertCircle, Receipt, RefreshCw } from 'lucide-react';
import type { Expense } from '../types/expense';
import { formatCurrency, formatExpenseDate } from '../utils/formatters';

interface ExpenseListProps {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function ExpenseList({ expenses, isLoading, error, onRetry }: ExpenseListProps) {
  return (
    <section
      aria-labelledby="expense-ledger-heading"
      className="rounded-lg border border-slate-200 bg-white"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h2
          id="expense-ledger-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Recent Expenses
        </h2>
        <span className="text-xs font-medium text-slate-500">Newest first</span>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading expenses"
          className="divide-y divide-slate-100"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="space-y-2">
                <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center px-6 py-12 text-center"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-900">
            Could not load expenses
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">{error}</p>
          <button
            id="retry-expenses-btn"
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : expenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-900">
            No expenses recorded yet
          </p>
          <p className="mt-1 max-w-xs text-sm text-slate-500">
            Add your first expense using the form to start tracking your spending.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">
                  {expense.title}
                </p>
                <p className="font-tabular mt-0.5 text-xs text-slate-500">
                  {formatExpenseDate(expense.date)}
                </p>
              </div>
              <p className="font-tabular shrink-0 text-sm font-semibold text-slate-900">
                {formatCurrency(expense.amount)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

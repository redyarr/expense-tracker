import { formatCurrency } from '../utils/formatters';

interface ExpenseSummaryProps {
  total: number;
  count: number;
  isLoading: boolean;
}

export function ExpenseSummary({ total, count, isLoading }: ExpenseSummaryProps) {
  return (
    <section
      aria-label="Expense Summary"
      className="rounded-lg border border-slate-200 bg-white p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            Total Expenses
          </p>
          {isLoading ? (
            <div
              aria-hidden="true"
              className="mt-2 h-10 w-44 animate-pulse rounded bg-slate-200"
            />
          ) : (
            <p
              id="total-expenses-amount"
              className="font-tabular mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              {formatCurrency(total)}
            </p>
          )}
        </div>

        <div className="mt-2 sm:mt-0 sm:text-right">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="h-5 w-24 animate-pulse rounded bg-slate-100 sm:ml-auto"
            />
          ) : (
            <p className="font-tabular text-sm text-slate-500">
              {count} {count === 1 ? 'recorded entry' : 'recorded entries'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

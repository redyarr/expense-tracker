import { useState, type FormEvent } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { useExpenseStore } from '../store/useExpenseStore';
import { parseApiError } from '../utils/apiErrors';
import { getTodayIsoDate } from '../utils/formatters';

export function ExpenseForm() {
  const addExpense = useExpenseStore((state) => state.addExpense);
  const isSubmitting = useExpenseStore((state) => state.isSubmitting);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayIsoDate);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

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
    setFormError(null);

    try {
      const parsedAmount = amount.trim() === '' ? Number.NaN : Number(amount);

      await addExpense({
        title: title.trim(),
        amount: parsedAmount,
        date,
      });

      setTitle('');
      setAmount('');
      setDate(getTodayIsoDate());
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.status === 422 && Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      } else {
        setFormError(parsed.message);
      }
    }
  };

  return (
    <section
      aria-labelledby="add-expense-heading"
      className="rounded-lg border border-slate-200 bg-white p-6"
    >
      <div className="mb-5">
        <h2
          id="add-expense-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Add Expense
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Record a new transaction to update your ledger.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="expense-title"
            className="block text-sm font-medium text-slate-700"
          >
            Title
          </label>
          <input
            id="expense-title"
            name="title"
            type="text"
            placeholder="e.g., Cloud Hosting Invoice"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearFieldError('title');
            }}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'expense-title-error' : undefined}
            className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
              fieldErrors.title
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
            }`}
          />
          {fieldErrors.title && (
            <p id="expense-title-error" className="mt-1.5 text-xs font-medium text-red-600">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="expense-amount"
            className="block text-sm font-medium text-slate-700"
          >
            Amount (USD)
          </label>
          <div className="relative mt-1.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-slate-400"
            >
              $
            </span>
            <input
              id="expense-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                clearFieldError('amount');
              }}
              aria-invalid={Boolean(fieldErrors.amount)}
              aria-describedby={fieldErrors.amount ? 'expense-amount-error' : undefined}
              className={`font-tabular block w-full rounded-md border bg-white py-2 pr-3 pl-7 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                fieldErrors.amount
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
              }`}
            />
          </div>
          {fieldErrors.amount && (
            <p id="expense-amount-error" className="mt-1.5 text-xs font-medium text-red-600">
              {fieldErrors.amount}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="expense-date"
            className="block text-sm font-medium text-slate-700"
          >
            Date
          </label>
          <input
            id="expense-date"
            name="date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clearFieldError('date');
            }}
            aria-invalid={Boolean(fieldErrors.date)}
            aria-describedby={fieldErrors.date ? 'expense-date-error' : undefined}
            className={`font-tabular mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
              fieldErrors.date
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
            }`}
          />
          {fieldErrors.date && (
            <p id="expense-date-error" className="mt-1.5 text-xs font-medium text-red-600">
              {fieldErrors.date}
            </p>
          )}
        </div>

        <button
          id="submit-expense-btn"
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? 'Saving expense…' : 'Add Expense'}
        </button>
      </form>
    </section>
  );
}

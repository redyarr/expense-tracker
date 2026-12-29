import { create } from 'zustand';
import { expenseService } from '../services/expenseService';
import type { CreateExpensePayload, Expense } from '../types/expense';
import { parseApiError } from '../utils/apiErrors';

interface ExpenseState {
  expenses: Expense[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  fetchExpenses: () => Promise<void>;
  addExpense: (payload: CreateExpensePayload) => Promise<Expense>;
  reset: () => void;
}

function sortByLatestDate(items: Expense[]): Expense[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.id - a.id;
  });
}

export const useExpenseStore = create<ExpenseState>((set) => ({
  expenses: [],
  isLoading: false,
  isSubmitting: false,
  error: null,

  async fetchExpenses(): Promise<void> {
    set({ isLoading: true, error: null });
    try {
      const expenses = await expenseService.getExpenses();
      set({ expenses, isLoading: false, error: null });
    } catch (err) {
      const parsed = parseApiError(err);
      set({ isLoading: false, error: parsed.message });
    }
  },

  async addExpense(payload: CreateExpensePayload): Promise<Expense> {
    set({ isSubmitting: true });
    try {
      const created = await expenseService.createExpense(payload);
      set((state) => ({
        expenses: sortByLatestDate([created, ...state.expenses]),
        isSubmitting: false,
      }));
      return created;
    } catch (err) {
      set({ isSubmitting: false });
      throw err;
    }
  },

  reset(): void {
    set({
      expenses: [],
      isLoading: false,
      isSubmitting: false,
      error: null,
    });
  },
}));

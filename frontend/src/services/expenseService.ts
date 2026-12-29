import type { ApiSuccessResponse } from '../types/api';
import type { CreateExpensePayload, Expense } from '../types/expense';
import { api } from './api';

export const expenseService = {
  async getExpenses(): Promise<Expense[]> {
    const response = await api.get<ApiSuccessResponse<Expense[]>>('/expenses');
    return response.data.data;
  },

  async createExpense(payload: CreateExpensePayload): Promise<Expense> {
    const response = await api.post<ApiSuccessResponse<Expense>>('/expenses', payload);
    return response.data.data;
  },
};

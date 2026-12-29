export interface Expense {
  id: number;
  title: string;
  amount: number;
  date: string;
  created_at: string | null;
}

export interface CreateExpensePayload {
  title: string;
  amount: number;
  date: string;
}

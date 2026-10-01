export interface Expense {
  id: number;
  description: string;
  amount: number;
  category: string;
  expenseDate: string;
  userId: number;
}

export interface ExpensePageResponse {
  data: Expense[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface CreateExpenseRequest {
  description: string;
  amount: number;
  category: string;
  expenseDate: string;
}

export interface LoginResponse {
  token: string;
}

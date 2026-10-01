import type { ExpenseCategory } from '../constants/expenseCategories'

export interface Expense {
  id: number
  description: string
  amount: number
  category: ExpenseCategory
  expenseDate: string
  userId: number
}

export interface ExpensePageResponse {
  data: Expense[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface CreateExpenseRequest {
  description: string
  amount: number
  category: ExpenseCategory
  expenseDate: string
}

export interface LoginResponse {
  token: string
}
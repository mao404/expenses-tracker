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

// --- Statistics ---

export type StatisticsGroupBy = 'DAY' | 'WEEK' | 'MONTH'

export interface StatisticsSummaryResponse {
  totalAmount: number
  transactionCount: number
  averageAmount: number
}

export interface CategoryStatisticResponse {
  category: ExpenseCategory
  totalAmount: number
  transactionCount: number
  percentage: number
}

export interface DateStatisticResponse {
  period: string
  totalAmount: number
  transactionCount: number
}

export interface StatisticsFilters {
  from?: string
  to?: string
  groupBy?: StatisticsGroupBy
}
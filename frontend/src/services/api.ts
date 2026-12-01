import type {
  CategoryStatisticResponse,
  CreateExpenseRequest,
  DateStatisticResponse,
  ExpensePageResponse,
  LoginResponse,
  StatisticsFilters,
  StatisticsSummaryResponse,
} from "../types/expense";
import type { ExpenseCategory } from "../constants/expenseCategories";

const API_BASE_URL = "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    let message = "Request failed";

    try {
      const error = await response.json();
      message = error.message ?? message;
    } catch {
      // Response without JSON body.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export interface ExpenseFilters {
  category?: ExpenseCategory;
  from?: string;
  to?: string;
  sort?: string;
  page?: number;
  size?: number;
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  });
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<void> {
  await request<unknown>("/users", {
    method: "POST",
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  });
}

export async function getExpenses(
  filters: ExpenseFilters = {},
): Promise<ExpensePageResponse> {
  const params = new URLSearchParams();

  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 20));

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  return request<ExpensePageResponse>(`/expenses?${params.toString()}`);
}

export async function createExpense(
  expense: CreateExpenseRequest,
): Promise<void> {
  await request("/expenses", {
    method: "POST",
    body: JSON.stringify(expense),
  });
}

export async function updateExpense(
  id: number,
  expense: CreateExpenseRequest,
): Promise<void> {
  await request(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(expense),
  });
}

export async function deleteExpense(id: number): Promise<void> {
  await request(`/expenses/${id}`, {
    method: "DELETE",
  });
}

export async function getStatisticsSummary(
  filters: StatisticsFilters = {},
): Promise<StatisticsSummaryResponse> {
  const params = new URLSearchParams();

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  const query = params.size > 0 ? `?${params.toString()}` : "";
  return request<StatisticsSummaryResponse>(`/statistics/summary${query}`);
}

export async function getStatisticsByCategory(
  filters: StatisticsFilters = {},
): Promise<CategoryStatisticResponse[]> {
  const params = new URLSearchParams();

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  const query = params.size > 0 ? `?${params.toString()}` : "";
  return request<CategoryStatisticResponse[]>(
    `/statistics/by-category${query}`,
  );
}

export async function getStatisticsByDate(
  filters: StatisticsFilters = {},
): Promise<DateStatisticResponse[]> {
  const params = new URLSearchParams();

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  if (filters.groupBy) {
    params.set("groupBy", filters.groupBy);
  }

  const query = params.size > 0 ? `?${params.toString()}` : "";
  return request<DateStatisticResponse[]>(`/statistics/by-date${query}`);
}

import type {
  CreateExpenseRequest,
  ExpensePageResponse,
  LoginResponse,
} from "../types/expense";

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

export async function getExpenses(): Promise<ExpensePageResponse> {
  return request<ExpensePageResponse>(
    "/expenses?page=0&size=20&sort=expenseDate,desc",
  );
}

export async function createExpense(
  expense: CreateExpenseRequest,
): Promise<void> {
  await request("/expenses", {
    method: "POST",
    body: JSON.stringify(expense),
  });
}

export async function deleteExpense(id: number): Promise<void> {
  await request(`/expenses/${id}`, {
    method: "DELETE",
  });
}

import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

import AppLayout from "../components/layout/AppLayout";
import ExpenseForm from "../components/expenses/ExpenseForm";
import ExpenseList from "../components/expenses/ExpenseList";
import ExpenseFilters from "../components/expenses/ExpenseFilters";
import StatCard from "../components/dashboard/StatCard";
import {
  createExpense,
  deleteExpense,
  getExpenses,
  type ExpenseFilters as ExpenseFiltersParams,
} from "../services/api";
import type { Expense } from "../types/expense";
import type { ExpenseCategory } from "../constants/expenseCategories";
import type { ExpenseFilterValues } from "../components/expenses/ExpenseFilters";
import { formatCurrency } from "../utils/formatters";

interface ExpensesPageProps {
  onLogout: () => void;
}

const DEFAULT_FILTERS: ExpenseFilterValues = {
  category: "",
  from: "",
  to: "",
  sort: "expenseDate,desc",
};

export default function ExpensesPage({ onLogout }: ExpensesPageProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory | "">("");
  const [expenseDate, setExpenseDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<ExpenseFilterValues>(DEFAULT_FILTERS);

  async function loadExpenses(filterValues: ExpenseFilterValues = filters) {
    setError("");
    setLoading(true);

    const params: ExpenseFiltersParams = {
      page: 0,
      size: 20,
      sort: filterValues.sort,
    };

    if (filterValues.category) {
      params.category = filterValues.category;
    }

    if (filterValues.from) {
      params.from = filterValues.from;
    }

    if (filterValues.to) {
      params.to = filterValues.to;
    }

    try {
      const response = await getExpenses(params);
      setExpenses(response.data);
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setError(
        error instanceof Error ? error.message : "Unable to load expenses",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadExpenses(DEFAULT_FILTERS);
  }, []);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!category) {
      setError("Please select a category");
      return;
    }

    try {
      await createExpense({
        description,
        amount: Number(amount),
        category,
        expenseDate,
      });

      setDescription("");
      setAmount("");
      setCategory("");
      setExpenseDate("");

      await loadExpenses();
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setError(
        error instanceof Error ? error.message : "Unable to create expense",
      );
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteExpense(id);
      await loadExpenses();
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setError(
        error instanceof Error ? error.message : "Unable to delete expense",
      );
    }
  }

  function handleApplyFilters(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    if (filters.from && filters.to && filters.from > filters.to) {
      setError("The start date cannot be later than the end date.");
      return;
    }

    void loadExpenses(filters);
  }

  function handleClearFilters() {
    setFilters(DEFAULT_FILTERS);
    void loadExpenses(DEFAULT_FILTERS);
  }

  const totalAmount = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const averageAmount = expenses.length > 0 ? totalAmount / expenses.length : 0;

  return (
    <AppLayout onLogout={onLogout}>
      <div id="expenses" className="space-y-8">
        <section>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Personal finance
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Your expenses
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Keep track of your spending and manage your personal expenses
                from one place.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadExpenses()}
              className="inline-flex w-fit items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            type="money"
            label="Total spent"
            value={formatCurrency(totalAmount)}
            description="Across your current expenses"
          />

          <StatCard
            type="count"
            label="Transactions"
            value={String(expenses.length)}
            description="Expenses currently loaded"
          />

          <StatCard
            type="average"
            label="Average expense"
            value={formatCurrency(averageAmount)}
            description="Average amount per transaction"
          />
        </section>

        <section>
          <ExpenseFilters
            values={filters}
            onChange={setFilters}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />
        </section>

        {error && !loading && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <ExpenseForm
            description={description}
            amount={amount}
            category={category}
            expenseDate={expenseDate}
            error=""
            onDescriptionChange={setDescription}
            onAmountChange={setAmount}
            onCategoryChange={setCategory}
            onExpenseDateChange={setExpenseDate}
            onSubmit={handleSubmit}
          />

          <ExpenseList
            expenses={expenses}
            loading={loading}
            onDelete={(id) => void handleDelete(id)}
          />
        </section>
      </div>
    </AppLayout>
  );
}

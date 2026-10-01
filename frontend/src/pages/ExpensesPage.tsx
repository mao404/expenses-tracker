import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

import AppLayout from "../components/layout/AppLayout";
import ExpenseForm from "../components/expenses/ExpenseForm";
import ExpenseList from "../components/expenses/ExpenseList";
import StatCard from "../components/dashboard/StatCard";
import { createExpense, deleteExpense, getExpenses } from "../services/api";
import type { Expense } from "../types/expense";

interface ExpensesPageProps {
  onLogout: () => void;
}

export default function ExpensesPage({ onLogout }: ExpensesPageProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadExpenses() {
    setError("");
    setLoading(true);

    try {
      const response = await getExpenses();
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
    void loadExpenses();
  }, []);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    try {
      await createExpense({
        description,
        amount: Number(amount),
        category: category.toUpperCase(),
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
            value={`$${totalAmount.toFixed(2)}`}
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
            value={`$${averageAmount.toFixed(2)}`}
            description="Average amount per transaction"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <ExpenseForm
            description={description}
            amount={amount}
            category={category}
            expenseDate={expenseDate}
            error={error}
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

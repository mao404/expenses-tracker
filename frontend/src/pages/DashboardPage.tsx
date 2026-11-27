import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

import AppLayout from "../components/layout/AppLayout";
import StatCard from "../components/dashboard/StatCard";
import ExpenseForm from "../components/expenses/ExpenseForm";
import RecentExpenses from "../components/expenses/RecentExpenses";
import ConfirmDialog from "../components/common/ConfirmDialog";

import { useToast } from "../context/ToastContext";

import { createExpense, deleteExpense, getExpenses } from "../services/api";

import type { Expense } from "../types/expense";
import type { ExpenseCategory } from "../constants/expenseCategories";
import type { AppView } from "../types/navigation";

import { formatCurrency } from "../utils/formatters";

interface DashboardPageProps {
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
}

const RECENT_EXPENSES_SIZE = 5;

export default function DashboardPage({
  onLogout,
  onNavigate,
}: DashboardPageProps) {
  const { showToast } = useToast();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalElements, setTotalElements] = useState(0);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory | "">("");
  const [expenseDate, setExpenseDate] = useState("");

  const [loadError, setLoadError] = useState("");
  const [createError, setCreateError] = useState("");
  const [loading, setLoading] = useState(true);
  const [creatingExpense, setCreatingExpense] = useState(false);

  const [deletingExpenseId, setDeletingExpenseId] = useState<number | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function loadRecentExpenses() {
    setLoadError("");
    setLoading(true);

    try {
      const response = await getExpenses({
        page: 0,
        size: RECENT_EXPENSES_SIZE,
        sort: "expenseDate,desc",
      });

      setExpenses(response.data);
      setTotalElements(response.totalElements);
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setLoadError(
        error instanceof Error ? error.message : "Unable to load expenses",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRecentExpenses();
  }, []);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError("");

    if (!category) {
      setCreateError("Please select a category");
      return;
    }

    setCreatingExpense(true);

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

      showToast("Expense created successfully");

      await loadRecentExpenses();
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setCreateError(
        error instanceof Error ? error.message : "Unable to create expense",
      );
    } finally {
      setCreatingExpense(false);
    }
  }

  function handleDelete(id: number) {
    setDeleteError("");
    setDeletingExpenseId(id);
  }

  async function confirmDelete() {
    if (deletingExpenseId === null || deleting) {
      return;
    }

    setDeleting(true);

    try {
      await deleteExpense(deletingExpenseId);

      setDeletingExpenseId(null);
      setDeleteError("");

      await loadRecentExpenses();

      showToast("Expense deleted successfully");
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        setDeletingExpenseId(null);
        onLogout();
        return;
      }

      setDeleteError(
        error instanceof Error ? error.message : "Unable to delete expense",
      );
    } finally {
      setDeleting(false);
    }
  }

  function handleCancelDelete() {
    if (deleting) {
      return;
    }

    setDeletingExpenseId(null);
    setDeleteError("");
  }

  const recentTotal = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const recentAverage = expenses.length > 0 ? recentTotal / expenses.length : 0;

  return (
    <AppLayout
      activeView="dashboard"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="space-y-8">
        <section>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                Personal finance
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
                Dashboard
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                Keep an eye on your recent spending and quickly add new
                expenses.
              </p>
            </div>

            {totalElements > 5 && (
              <button
                type="button"
                onClick={() => onNavigate("expenses")}
                className="w-fit rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
              >
                Manage all expenses
              </button>
            )}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            type="money"
            label="Recent total"
            value={formatCurrency(recentTotal)}
            description="Total across your five latest expenses"
          />

          <StatCard
            type="count"
            label="Transactions"
            value={String(totalElements)}
            description="Total expenses in your account"
          />

          <StatCard
            type="average"
            label="Recent average"
            value={formatCurrency(recentAverage)}
            description="Average across your latest expenses"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <ExpenseForm
            description={description}
            amount={amount}
            category={category}
            expenseDate={expenseDate}
            error={createError}
            submitting={creatingExpense}
            onDescriptionChange={setDescription}
            onAmountChange={setAmount}
            onCategoryChange={setCategory}
            onExpenseDateChange={setExpenseDate}
            onSubmit={handleSubmit}
          />

          <div className="space-y-4">
            {loadError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                {loadError}
              </div>
            )}

            <RecentExpenses
              expenses={expenses}
              loading={loading}
              totalElements={totalElements}
              onDelete={handleDelete}
              onViewAll={() => onNavigate("expenses")}
            />
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={deletingExpenseId !== null}
        title="Delete expense?"
        message="This action cannot be undone. Are you sure you want to delete this expense?"
        confirmLabel="Delete expense"
        cancelLabel="Cancel"
        loading={deleting}
        error={deleteError}
        onConfirm={() => void confirmDelete()}
        onCancel={handleCancelDelete}
      />
    </AppLayout>
  );
}

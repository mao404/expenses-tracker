import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

import AppLayout from "../components/layout/AppLayout";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ExpenseFilters from "../components/expenses/ExpenseFilters";
import ExpenseTable from "../components/expenses/ExpenseTable";
import ExpenseForm from "../components/expenses/ExpenseForm";

import {
  deleteExpense,
  getExpenses,
  updateExpense,
  type ExpenseFilters as ExpenseFiltersParams,
} from "../services/api";

import type { Expense } from "../types/expense";
import type { ExpenseCategory } from "../constants/expenseCategories";
import type { ExpenseFilterValues } from "../components/expenses/ExpenseFilters";
import type { AppView } from "../types/navigation";

import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/formatters";

interface ExpensesPageProps {
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
}

const PAGE_SIZE = 20;

const DEFAULT_FILTERS: ExpenseFilterValues = {
  category: "",
  from: "",
  to: "",
  sort: "expenseDate,desc",
};

export default function ExpensesPage({
  onLogout,
  onNavigate,
}: ExpensesPageProps) {
  const { showToast } = useToast();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<ExpenseFilterValues>(DEFAULT_FILTERS);

  const [loadError, setLoadError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState<ExpenseCategory | "">("");
  const [editExpenseDate, setEditExpenseDate] = useState("");
  const [editError, setEditError] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  const [deletingExpenseId, setDeletingExpenseId] = useState<number | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function loadExpenses(
    filterValues: ExpenseFilterValues = filters,
    requestedPage = page,
  ) {
    setLoadError("");
    setLoading(true);

    const params: ExpenseFiltersParams = {
      page: requestedPage,
      size: PAGE_SIZE,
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
      setPage(response.page);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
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
    void loadExpenses(DEFAULT_FILTERS, 0);
  }, []);

  function handleApplyFilters(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilterError("");

    if (filters.from && filters.to && filters.from > filters.to) {
      setFilterError("The start date cannot be later than the end date.");
      return;
    }

    setPage(0);
    void loadExpenses(filters, 0);
  }

  function handleClearFilters() {
    setFilters(DEFAULT_FILTERS);
    setFilterError("");
    setPage(0);
    void loadExpenses(DEFAULT_FILTERS, 0);
  }

  function handlePageChange(nextPage: number) {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === page) {
      return;
    }

    setPage(nextPage);
    void loadExpenses(filters, nextPage);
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

      const nextPage = expenses.length === 1 && page > 0 ? page - 1 : page;

      setDeletingExpenseId(null);
      setDeleteError("");

      await loadExpenses(filters, nextPage);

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

  function handleEdit(expense: Expense) {
    setEditingExpense(expense);

    setEditDescription(expense.description);
    setEditAmount(String(expense.amount));
    setEditCategory(expense.category);
    setEditExpenseDate(expense.expenseDate);
    setEditError("");
  }

  function handleCancelEdit() {
    if (editSaving) {
      return;
    }

    setEditingExpense(null);
    setEditError("");
  }

  async function handleUpdate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setEditError("");

    if (!editingExpense || editSaving) {
      return;
    }

    if (!editCategory) {
      setEditError("Please select a category");
      return;
    }

    setEditSaving(true);

    try {
      await updateExpense(editingExpense.id, {
        description: editDescription,
        amount: Number(editAmount),
        category: editCategory,
        expenseDate: editExpenseDate,
      });

      setEditingExpense(null);

      await loadExpenses(filters, page);

      showToast("Expense updated successfully");
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setEditError(
        error instanceof Error ? error.message : "Unable to update expense",
      );
    } finally {
      setEditSaving(false);
    }
  }

  const pageTotal = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  return (
    <AppLayout
      activeView="expenses"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="space-y-8">
        <section>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <button
                type="button"
                onClick={() => onNavigate("dashboard")}
                className="mb-4 text-sm font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                ← Back to dashboard
              </button>

              <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                Expense management
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
                All expenses
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                Filter, review and manage all of your recorded transactions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="w-fit rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/10 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-900/50"
            >
              + New expense
            </button>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Matching transactions
            </p>

            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {totalElements}
            </p>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Results matching the current filters
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Current page total
            </p>

            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {formatCurrency(pageTotal)}
            </p>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Total amount on this page
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:col-span-2 lg:col-span-1">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Page
            </p>

            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {totalPages === 0 ? 0 : page + 1}{" "}
              <span className="text-lg font-medium text-slate-400 dark:text-slate-500">
                / {totalPages}
              </span>
            </p>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {PAGE_SIZE} results per page
            </p>
          </article>
        </section>

        <section className="space-y-3">
          <ExpenseFilters
            values={filters}
            loading={loading}
            onChange={(values) => {
              setFilters(values);
              setFilterError("");
            }}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />

          {filterError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {filterError}
            </div>
          )}
        </section>

        <section>
          {loadError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {loadError}
            </div>
          )}

          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Transactions
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing page {totalPages === 0 ? 0 : page + 1} of {totalPages}
              </p>
            </div>
          </div>

          <ExpenseTable
            expenses={expenses}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          {totalPages > 1 && (
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {page * PAGE_SIZE + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {Math.min((page + 1) * PAGE_SIZE, totalElements)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {totalElements}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={loading || page === 0}
                  onClick={() => handlePageChange(page - 1)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  ← Previous
                </button>

                <span className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {page + 1} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={loading || page >= totalPages - 1}
                  onClick={() => handlePageChange(page + 1)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {editingExpense && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm dark:bg-slate-950/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-expense-title"
        >
          <div className="relative w-full max-w-xl">
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={editSaving}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg text-slate-400 shadow-sm transition hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              aria-label="Close edit dialog"
            >
              ×
            </button>

            <ExpenseForm
              mode="edit"
              description={editDescription}
              amount={editAmount}
              category={editCategory}
              expenseDate={editExpenseDate}
              error={editError}
              submitting={editSaving}
              onCancel={handleCancelEdit}
              onDescriptionChange={setEditDescription}
              onAmountChange={setEditAmount}
              onCategoryChange={setEditCategory}
              onExpenseDateChange={setEditExpenseDate}
              onSubmit={handleUpdate}
            />

            <span id="edit-expense-title" className="sr-only">
              Edit expense
            </span>
          </div>
        </div>
      )}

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

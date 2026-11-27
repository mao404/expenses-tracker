import type { Expense } from "../../types/expense";

import { formatCurrency, formatDate } from "../../utils/formatters";

interface RecentExpensesProps {
  expenses: Expense[];
  loading: boolean;
  totalElements: number;
  onDelete: (id: number) => void;
  onViewAll: () => void;
}

function ReceiptIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 8h6M9 12h6M9 16h3"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 12h14M13 6l6 6-6 6"
      />
    </svg>
  );
}

export default function RecentExpenses({
  expenses,
  loading,
  totalElements,
  onDelete,
  onViewAll,
}: RecentExpensesProps) {
  const initialLoading = loading && expenses.length === 0;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <ReceiptIcon />
          </div>

          <div>
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Transactions
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
              Recent expenses
            </h2>

            <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
              Your five most recent transactions.
            </p>
          </div>
        </div>

        {totalElements > 5 && (
          <button
            type="button"
            onClick={onViewAll}
            className="flex w-fit items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:border-blue-800 dark:hover:bg-blue-950"
          >
            View all
            <ArrowRightIcon />
          </button>
        )}
      </div>

      <div className="p-6">
        {initialLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-slate-100 p-4 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/5 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-1/4 rounded bg-slate-100 dark:bg-slate-800/60" />
                  </div>

                  <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-800 dark:text-slate-500">
              <ReceiptIcon />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
              No expenses yet
            </p>

            <p className="mx-auto mt-1 max-w-xs text-sm leading-5 text-slate-500 dark:text-slate-400">
              Create your first expense and it will appear here.
            </p>
          </div>
        ) : (
          <div className="relative">
            <div className="space-y-3">
              {expenses.map((expense) => (
                <article
                  key={expense.id}
                  className="group rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/30 hover:shadow-sm dark:border-slate-800 dark:hover:border-blue-800/80 dark:hover:bg-blue-950/20"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {expense.description}
                        </h3>

                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          {expense.category}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(expense.expenseDate)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <strong className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(Number(expense.amount))}
                      </strong>

                      <button
                        type="button"
                        onClick={() => onDelete(expense.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-2 text-xs font-semibold text-red-500 opacity-100 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:text-red-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/50 dark:hover:text-red-300 sm:opacity-0 sm:group-hover:opacity-100"
                        aria-label={`Delete ${expense.description}`}
                      >
                        <TrashIcon />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {loading && (
              <div
                className="pointer-events-none absolute inset-0 rounded-xl bg-white/30 backdrop-blur-[1px] dark:bg-slate-950/40"
                aria-hidden="true"
              />
            )}
          </div>
        )}
      </div>
    </article>
  );
}

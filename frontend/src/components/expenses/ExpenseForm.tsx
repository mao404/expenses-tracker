import type { SyntheticEvent } from "react";
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "../../constants/expenseCategories";

interface ExpenseFormProps {
  description: string;
  amount: string;
  category: ExpenseCategory | "";
  expenseDate: string;
  error: string;
  mode?: "create" | "edit";
  submitting?: boolean;
  onCancel?: () => void;
  onDescriptionChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onCategoryChange: (value: ExpenseCategory) => void;
  onExpenseDateChange: (value: string) => void;
  onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m15 5 4 4M13 7l-8 8-1 4 4-1 8-8"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function ExpenseForm({
  description,
  amount,
  category,
  expenseDate,
  error,
  mode = "create",
  submitting = false,
  onCancel,
  onDescriptionChange,
  onAmountChange,
  onCategoryChange,
  onExpenseDateChange,
  onSubmit,
}: ExpenseFormProps) {
  const isEdit = mode === "edit";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-5 dark:border-slate-800 dark:from-slate-800/80 dark:to-slate-900">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
            {isEdit ? <EditIcon /> : <PlusIcon />}
          </div>

          <div>
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {isEdit ? "Edit expense" : "New expense"}
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
              {isEdit ? "Update transaction" : "Add a transaction"}
            </h2>

            <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
              {isEdit
                ? "Update the information for this expense."
                : "Record a new expense and keep your finances up to date."}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 p-6">
        <fieldset disabled={submitting} className="space-y-5">
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Description
            </label>

            <input
              id="description"
              value={description}
              onChange={(event) => onDescriptionChange(event.target.value)}
              placeholder="Lunch with coworkers"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:bg-slate-800 dark:focus:ring-blue-900/40"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="amount"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Amount
              </label>

              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-semibold text-slate-400 dark:text-slate-500">
                  $
                </span>

                <input
                  id="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => onAmountChange(event.target.value)}
                  placeholder="0.00"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:bg-slate-800 dark:focus:ring-blue-900/40"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Category
              </label>

              <div className="relative">
                <select
                  id="category"
                  value={category}
                  onChange={(event) =>
                    onCategoryChange(event.target.value as ExpenseCategory)
                  }
                  required
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:bg-slate-800 dark:focus:ring-blue-900/40"
                >
                  <option value="" disabled>
                    Select a category
                  </option>

                  {EXPENSE_CATEGORIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 dark:text-slate-500">
                  <ChevronDownIcon />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="expenseDate"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Date
            </label>

            <input
              id="expenseDate"
              type="date"
              value={expenseDate}
              onChange={(event) => onExpenseDateChange(event.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:bg-slate-800 dark:focus:ring-blue-900/40"
            />
          </div>
        </fieldset>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div
          className={`flex flex-col-reverse gap-3 ${
            isEdit ? "sm:flex-row" : ""
          }`}
        >
          {isEdit && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 sm:flex-1"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/10 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-blue-900/50"
          >
            {submitting ? (
              <>
                <svg
                  className="h-5 w-5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
                  />
                </svg>
                {isEdit ? "Saving changes..." : "Creating..."}
              </>
            ) : (
              <>
                {isEdit ? <EditIcon /> : <PlusIcon />}
                {isEdit ? "Save changes" : "Create expense"}
              </>
            )}
          </button>
        </div>
      </form>
    </article>
  );
}

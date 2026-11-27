import type { SyntheticEvent } from "react";
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "../../constants/expenseCategories";

export interface ExpenseFilterValues {
  category: ExpenseCategory | "";
  from: string;
  to: string;
  sort: string;
}

interface ExpenseFiltersProps {
  values: ExpenseFilterValues;
  loading?: boolean;
  onChange: (values: ExpenseFilterValues) => void;
  onApply: (event: SyntheticEvent<HTMLFormElement>) => void;
  onClear: () => void;
}

function FilterIcon() {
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
        d="M4 6h16M7 12h10M10 18h4"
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

export default function ExpenseFilters({
  values,
  loading = false,
  onChange,
  onApply,
  onClear,
}: ExpenseFiltersProps) {
  function update(changes: Partial<ExpenseFilterValues>) {
    onChange({
      ...values,
      ...changes,
    });
  }

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
          <FilterIcon />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Filter expenses
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Narrow the transactions shown below.
          </p>
        </div>
      </div>

      <form
        onSubmit={onApply}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label
            htmlFor="filter-category"
            className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            Category
          </label>

          <div className="relative">
            <select
              id="filter-category"
              value={values.category}
              onChange={(event) =>
                update({
                  category: event.target.value as ExpenseCategory | "",
                })
              }
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-9 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
            >
              <option value="">All categories</option>

              {EXPENSE_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 dark:text-slate-500">
              <ChevronDownIcon />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-from"
            className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            From
          </label>

          <input
            id="filter-from"
            type="date"
            value={values.from}
            onChange={(event) =>
              update({
                from: event.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
          />
        </div>

        <div>
          <label
            htmlFor="filter-to"
            className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            To
          </label>

          <input
            id="filter-to"
            type="date"
            value={values.to}
            onChange={(event) =>
              update({
                to: event.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
          />
        </div>

        <div>
          <label
            htmlFor="filter-sort"
            className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            Sort by
          </label>

          <div className="relative">
            <select
              id="filter-sort"
              value={values.sort}
              onChange={(event) =>
                update({
                  sort: event.target.value,
                })
              }
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-9 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
            >
              <option value="expenseDate,desc">Newest first</option>

              <option value="expenseDate,asc">Oldest first</option>

              <option value="amount,desc">Highest amount</option>

              <option value="amount,asc">Lowest amount</option>
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 dark:text-slate-500">
              <ChevronDownIcon />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row lg:col-span-4 lg:justify-end">
          <button
            type="button"
            onClick={onClear}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700"
          >
            Clear
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/10 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-blue-900/50"
          >
            {loading ? "Applying..." : "Apply filters"}
          </button>
        </div>
      </form>
    </div>
  );
}

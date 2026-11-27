import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

import AppLayout from "../components/layout/AppLayout";
import {
  getStatisticsByCategory,
  getStatisticsByDate,
  getStatisticsSummary,
} from "../services/api";

import type {
  CategoryStatisticResponse,
  DateStatisticResponse,
  StatisticsFilters,
  StatisticsGroupBy,
  StatisticsSummaryResponse,
} from "../types/expense";

import type { AppView } from "../types/navigation";
import { formatCurrency } from "../utils/formatters";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface StatisticsPageProps {
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  FOOD: "#10b981",
  TRANSPORT: "#3b82f6",
  ENTERTAINMENT: "#8b5cf6",
  BILLS: "#ef4444",
  HEALTH: "#ec4899",
  SHOPPING: "#f97316",
  OTHER: "#94a3b8",
};

const CATEGORY_LABELS: Record<string, string> = {
  FOOD: "Food",
  TRANSPORT: "Transport",
  ENTERTAINMENT: "Entertainment",
  BILLS: "Bills",
  HEALTH: "Health",
  SHOPPING: "Shopping",
  OTHER: "Other",
};

const EMPTY_SUMMARY: StatisticsSummaryResponse = {
  totalAmount: 0,
  transactionCount: 0,
  averageAmount: 0,
};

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

function ChartIcon() {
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
        d="M4 19V5M4 19h16"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 15l3-5 3 3 4-6"
      />
    </svg>
  );
}

function PieIcon() {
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
        d="M12 2a10 10 0 1 1-10 10h10V2Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 2a10 10 0 0 1 10 10H12V2Z"
      />
    </svg>
  );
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

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 h-7 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-3 h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800/60" />
    </div>
  );
}

interface TooltipPayloadItem {
  name: string;
  value: number;
  payload?: { period?: string; category?: string };
}

function CustomPieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0];
  const label = item.payload?.category
    ? (CATEGORY_LABELS[item.payload.category] ?? item.payload.category)
    : item.name;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </p>
      <p className="text-slate-500 dark:text-slate-400">
        {formatCurrency(item.value)}
      </p>
    </div>
  );
}

function CustomBarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </p>
      <p className="text-slate-500 dark:text-slate-400">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

export default function StatisticsPage({
  onLogout,
  onNavigate,
}: StatisticsPageProps) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [groupBy, setGroupBy] = useState<StatisticsGroupBy | "">("");
  const [filterError, setFilterError] = useState("");

  const [summary, setSummary] = useState<StatisticsSummaryResponse>(EMPTY_SUMMARY);
  const [categoryData, setCategoryData] = useState<CategoryStatisticResponse[]>([]);
  const [dateData, setDateData] = useState<DateStatisticResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [dateError, setDateError] = useState("");

  async function fetchAll(filters: StatisticsFilters) {
    setLoading(true);
    setSummaryError("");
    setCategoryError("");
    setDateError("");

    const [summaryResult, categoryResult, dateResult] = await Promise.allSettled([
      getStatisticsSummary(filters),
      getStatisticsByCategory(filters),
      getStatisticsByDate(filters),
    ]);

    if (summaryResult.status === "fulfilled") {
      setSummary(summaryResult.value);
    } else {
      const err = summaryResult.reason;
      if (err instanceof Error && err.message === "Unauthorized") {
        onLogout();
        return;
      }
      setSummaryError(
        err instanceof Error ? err.message : "Unable to load summary",
      );
    }

    if (categoryResult.status === "fulfilled") {
      setCategoryData(categoryResult.value);
    } else {
      const err = categoryResult.reason;
      if (err instanceof Error && err.message === "Unauthorized") {
        onLogout();
        return;
      }
      setCategoryError(
        err instanceof Error ? err.message : "Unable to load category stats",
      );
    }

    if (dateResult.status === "fulfilled") {
      setDateData(dateResult.value);
    } else {
      const err = dateResult.reason;
      if (err instanceof Error && err.message === "Unauthorized") {
        onLogout();
        return;
      }
      setDateError(
        err instanceof Error ? err.message : "Unable to load date stats",
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    void fetchAll({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleApply(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilterError("");

    if (from && to && from > to) {
      setFilterError("The start date cannot be later than the end date.");
      return;
    }

    const filters: StatisticsFilters = {};
    if (from) filters.from = from;
    if (to) filters.to = to;
    if (groupBy) filters.groupBy = groupBy;

    void fetchAll(filters);
  }

  function handleClear() {
    setFrom("");
    setTo("");
    setGroupBy("");
    setFilterError("");
    void fetchAll({});
  }

  const pieData = categoryData.map((row) => ({
    name: CATEGORY_LABELS[row.category] ?? row.category,
    value: Number(row.totalAmount),
    category: row.category,
    percentage: row.percentage,
  }));

  const barData = dateData.map((row) => ({
    period: row.period,
    amount: Number(row.totalAmount),
  }));

  const hasCategory = categoryData.length > 0;
  const hasDate = dateData.length > 0;

  return (
    <AppLayout
      activeView="statistics"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="space-y-8">
        {/* Header */}
        <section>
          <div className="inline-flex items-center rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
            Insights
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Statistics
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Analyze your spending patterns with breakdowns by category and over time.
          </p>
        </section>

        {/* Filters */}
        <section>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                <FilterIcon />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Filter period
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Narrow the statistics to a specific date range.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleApply}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <label
                  htmlFor="stats-from"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  From
                </label>
                <input
                  id="stats-from"
                  type="date"
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setFilterError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
                />
              </div>

              <div>
                <label
                  htmlFor="stats-to"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  To
                </label>
                <input
                  id="stats-to"
                  type="date"
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value);
                    setFilterError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
                />
              </div>

              <div>
                <label
                  htmlFor="stats-groupby"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Group by
                </label>
                <div className="relative">
                  <select
                    id="stats-groupby"
                    value={groupBy}
                    onChange={(e) =>
                      setGroupBy(e.target.value as StatisticsGroupBy | "")
                    }
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-9 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:ring-blue-900/40"
                  >
                    <option value="">Auto</option>
                    <option value="DAY">Day</option>
                    <option value="WEEK">Week</option>
                    <option value="MONTH">Month</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 dark:text-slate-500">
                    <ChevronDownIcon />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row lg:col-span-1 lg:items-end lg:flex-col">
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={loading}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-600/10 transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-violet-900/50"
                >
                  {loading ? "Loading..." : "Apply"}
                </button>
              </div>
            </form>

            {filterError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                {filterError}
              </div>
            )}
          </div>
        </section>

        {/* Summary Cards */}
        <section className="grid gap-4 sm:grid-cols-3">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : summaryError ? (
            <div
              role="alert"
              className="sm:col-span-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {summaryError}
            </div>
          ) : (
            <>
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total spent
                    </p>
                    <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {formatCurrency(Number(summary.totalAmount))}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7.5A2.5 2.5 0 0 1 6.5 5H20v14H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h13.5A2.5 2.5 0 0 1 20 10.5V15h-4a2.5 2.5 0 0 1 0-5h4" />
                    </svg>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Sum of all expenses in the period
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Transactions
                    </p>
                    <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {summary.transactionCount}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 4h10M7 20h10M6 7h12v10H6z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 10h6M9 14h4" />
                    </svg>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Number of recorded expenses
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Average
                    </p>
                    <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {formatCurrency(Number(summary.averageAmount))}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V5M4 19h16" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m7 15 3-4 3 2 5-6" />
                    </svg>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Average amount per transaction
                </p>
              </article>
            </>
          )}
        </section>

        {/* Charts */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Category Pie Chart */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <PieIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                  Breakdown
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  By category
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Distribution of your expenses by type.
                </p>
              </div>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
              ) : categoryError ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                  {categoryError}
                </div>
              ) : !hasCategory ? (
                <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40">
                  <PieIcon />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No data for this period</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Try adjusting the date range.</p>
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieData.map((entry) => (
                          <Cell
                            key={entry.category}
                            fill={CATEGORY_COLORS[entry.category] ?? "#94a3b8"}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <ul className="mt-4 space-y-2">
                    {categoryData.map((row) => (
                      <li
                        key={row.category}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                CATEGORY_COLORS[row.category] ?? "#94a3b8",
                            }}
                          />
                          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                            {CATEGORY_LABELS[row.category] ?? row.category}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            {Number(row.percentage).toFixed(1)}%
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(Number(row.totalAmount))}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Date Bar Chart */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <ChartIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  Trend
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Over time
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Spending evolution grouped by period.
                </p>
              </div>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="h-72 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
              ) : dateError ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                  {dateError}
                </div>
              ) : !hasDate ? (
                <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40">
                  <ChartIcon />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No data for this period</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Try adjusting the date range.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={288}>
                  <BarChart
                    data={barData}
                    margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                    />
                    <XAxis
                      dataKey="period"
                      tick={{ fontSize: 11, fill: "currentColor" }}
                      className="text-slate-500 dark:text-slate-400"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "currentColor" }}
                      className="text-slate-500 dark:text-slate-400"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) =>
                        v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
                      }
                      width={48}
                    />
                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "transparent" }} />
                    <Legend
                      wrapperStyle={{ fontSize: 12 }}
                      formatter={() => "Amount"}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                      name="amount"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

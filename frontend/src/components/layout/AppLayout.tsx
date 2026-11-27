import type { ReactNode } from "react";

import SideBar from "./SideBar";
import ThemeToggle from "../common/ThemeToggle";
import type { AppView } from "../../types/navigation";

interface AppLayoutProps {
  children: ReactNode;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export default function AppLayout({
  children,
  activeView,
  onNavigate,
  onLogout,
}: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen">
        <SideBar
          activeView={activeView}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                  Expense Tracker
                </p>

                <h1 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                  {activeView === "dashboard" ? "Dashboard" : activeView === "statistics" ? "Statistics" : "All expenses"}
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <ThemeToggle />

                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                >
                  Logout
                </button>
              </div>
            </div>

            <nav
              aria-label="Mobile navigation"
              className="flex gap-2 border-t border-slate-100 px-4 py-2.5 dark:border-slate-800"
            >
              <button
                type="button"
                onClick={() => onNavigate("dashboard")}
                className={`flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold transition ${
                  activeView === "dashboard"
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => onNavigate("expenses")}
                className={`flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold transition ${
                  activeView === "expenses"
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                Expenses
              </button>

              <button
                type="button"
                onClick={() => onNavigate("statistics")}
                className={`flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold transition ${
                  activeView === "statistics"
                    ? "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                Stats
              </button>
            </nav>
          </header>

          <main className="flex-1">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

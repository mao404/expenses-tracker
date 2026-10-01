import type { ReactNode } from "react";

import Sidebar from "./Sidebar";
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
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar
          activeView={activeView}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white md:hidden">
            <div className="flex items-center justify-between px-4 py-4">
              <div>
                <p className="text-sm font-medium text-blue-600">
                  Expense Tracker
                </p>

                <h1 className="text-lg font-bold text-slate-900">
                  {activeView === "dashboard" ? "Dashboard" : "All expenses"}
                </h1>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                Logout
              </button>
            </div>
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

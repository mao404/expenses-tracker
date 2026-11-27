import { useState } from "react";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ExpensesPage from "./pages/ExpensesPage";
import StatisticsPage from "./pages/StatisticsPage";
import type { AppView } from "./types/navigation";

function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token"),
  );

  const [view, setView] = useState<AppView>("dashboard");

  function handleLogin(newToken: string) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setView("dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setView("dashboard");
  }

  function handleNavigate(nextView: AppView) {
    setView(nextView);
  }

  if (!token) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <>
      {view === "dashboard" && (
        <DashboardPage onLogout={handleLogout} onNavigate={handleNavigate} />
      )}

      {view === "expenses" && (
        <ExpensesPage onLogout={handleLogout} onNavigate={handleNavigate} />
      )}

      {view === "statistics" && (
        <StatisticsPage onLogout={handleLogout} onNavigate={handleNavigate} />
      )}
    </>
  );
}

export default App;

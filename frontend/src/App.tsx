import { useState } from "react";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ExpensesPage from "./pages/ExpensesPage";
import StatisticsPage from "./pages/StatisticsPage";
import type { AppView } from "./types/navigation";

type AuthView = "login" | "register";

function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token"),
  );

  const [authView, setAuthView] = useState<AuthView>("login");
  const [view, setView] = useState<AppView>("dashboard");

  function handleLogin(newToken: string) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setView("dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setAuthView("login");
    setView("dashboard");
  }

  function handleNavigate(nextView: AppView) {
    setView(nextView);
  }

  if (!token) {
    if (authView === "register") {
      return <RegisterPage onNavigateToLogin={() => setAuthView("login")} />;
    }

    return (
      <LoginPage
        onLogin={handleLogin}
        onNavigateToRegister={() => setAuthView("register")}
      />
    );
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

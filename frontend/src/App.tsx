import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import ExpensesPage from "./pages/ExpensesPage";

function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token"),
  );

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  if (!token) {
    return <LoginPage onLogin={setToken} />;
  }

  return <ExpensesPage onLogout={handleLogout} />;
}

export default App;

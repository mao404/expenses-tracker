import { useState } from "react";
import type { SyntheticEvent } from "react";
import { login } from "../services/api";

interface LoginPageProps {
  onLogin: (token: string) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await login(email, password);

      localStorage.setItem("token", response.token);
      onLogin(response.token);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to authenticate",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-center">
      <section className="card login-card">
        <h1>Expense Tracker</h1>
        <p className="muted">Sign in to manage your expenses.</p>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}

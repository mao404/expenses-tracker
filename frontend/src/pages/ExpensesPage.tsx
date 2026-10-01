import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { createExpense, deleteExpense, getExpenses } from "../services/api";
import type { Expense } from "../types/expense";

interface ExpensesPageProps {
  onLogout: () => void;
}

export default function ExpensesPage({ onLogout }: ExpensesPageProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadExpenses() {
    setError("");
    setLoading(true);

    try {
      const response = await getExpenses();
      setExpenses(response.data);
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setError(
        error instanceof Error ? error.message : "Unable to load expenses",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadExpenses();
  }, []);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    try {
      await createExpense({
        description,
        amount: Number(amount),
        category: category.toUpperCase(),
        expenseDate,
      });

      setDescription("");
      setAmount("");
      setCategory("");
      setExpenseDate("");

      await loadExpenses();
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setError(
        error instanceof Error ? error.message : "Unable to create expense",
      );
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteExpense(id);
      await loadExpenses();
    } catch (error) {
      if (error instanceof Error && error.message === "Unauthorized") {
        onLogout();
        return;
      }

      setError(
        error instanceof Error ? error.message : "Unable to delete expense",
      );
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <h1>Expenses</h1>
          <p className="muted">Your personal expenses</p>
        </div>

        <button className="secondary-button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="card">
        <h2>New expense</h2>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Description
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </label>

          <label>
            Amount
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </label>

          <label>
            Category
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="FOOD"
              required
            />
          </label>

          <label>
            Date
            <input
              type="date"
              value={expenseDate}
              onChange={(event) => setExpenseDate(event.target.value)}
              required
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button type="submit">Create expense</button>
        </form>
      </section>

      <section className="card">
        <div className="section-header">
          <h2>Your expenses</h2>

          <button className="secondary-button" onClick={loadExpenses}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="muted">Loading...</p>
        ) : expenses.length === 0 ? (
          <p className="muted">No expenses found.</p>
        ) : (
          <div className="expense-list">
            {expenses.map((expense) => (
              <article key={expense.id} className="expense-item">
                <div>
                  <strong>{expense.description}</strong>
                  <span className="muted">
                    {expense.category} · {expense.expenseDate}
                  </span>
                </div>

                <div className="expense-actions">
                  <strong>${expense.amount.toFixed(2)}</strong>

                  <button
                    className="danger-button"
                    onClick={() => handleDelete(expense.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

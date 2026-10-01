export const EXPENSE_CATEGORIES = [
  {
    value: "FOOD",
    label: "Food",
  },
  {
    value: "TRANSPORT",
    label: "Transport",
  },
  {
    value: "ENTERTAINMENT",
    label: "Entertainment",
  },
  {
    value: "BILLS",
    label: "Bills",
  },
  {
    value: "HEALTH",
    label: "Health",
  },
  {
    value: "SHOPPING",
    label: "Shopping",
  },
  {
    value: "OTHER",
    label: "Other",
  },
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]["value"];

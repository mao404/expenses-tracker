interface StatCardProps {
  label: string;
  value: string;
  description: string;
  type: "money" | "count" | "average";
}

function Icon({ type }: { type: StatCardProps["type"] }) {
  if (type === "count") {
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
          d="M7 4h10M7 20h10M6 7h12v10H6z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 10h6M9 14h4" />
      </svg>
    );
  }

  if (type === "average") {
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
          d="m7 15 3-4 3 2 5-6"
        />
      </svg>
    );
  }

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
        d="M4 7.5A2.5 2.5 0 0 1 6.5 5H20v14H6.5A2.5 2.5 0 0 1 4 16.5v-9Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 8h13.5A2.5 2.5 0 0 1 20 10.5V15h-4a2.5 2.5 0 0 1 0-5h4"
      />
    </svg>
  );
}

const styles = {
  money: {
    icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    value: "text-slate-900 dark:text-slate-100",
  },
  count: {
    icon: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
    value: "text-slate-900 dark:text-slate-100",
  },
  average: {
    icon: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
    value: "text-slate-900 dark:text-slate-100",
  },
} as const;

export default function StatCard({
  label,
  value,
  description,
  type,
}: StatCardProps) {
  const style = styles[type];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>

          <p
            className={`mt-3 text-2xl font-bold tracking-tight ${style.value}`}
          >
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}
        >
          <Icon type={type} />
        </div>
      </div>

      <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </article>
  );
}

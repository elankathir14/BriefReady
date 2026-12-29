import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface/60 px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-text-secondary">
        {icon}
      </div>
      <h2 className="mt-4 text-sm font-semibold text-text-primary">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-text-secondary">
        {description}
      </p>
      {action ? (
        <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>
      ) : null}
    </div>
  );
}

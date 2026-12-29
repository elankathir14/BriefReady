import { API_V1_PREFIX } from "../../services/api";
import type { HealthState } from "../../types/api";
import { RefreshIcon } from "../ui/Icons";

interface BackendHealthBadgeProps {
  health: HealthState;
  onRetry: () => void;
}

export function BackendHealthBadge({
  health,
  onRetry,
}: BackendHealthBadgeProps) {
  const toneClasses =
    health.status === "connected"
      ? "border-confirmed-border bg-confirmed-bg text-confirmed-text"
      : health.status === "disconnected"
        ? "border-unclear-border bg-unclear-bg text-unclear-text"
        : "border-border bg-surface-secondary text-text-secondary";

  const dotClass =
    health.status === "connected"
      ? "bg-confirmed"
      : health.status === "disconnected"
        ? "bg-unclear"
        : "bg-text-muted";

  const label =
    health.status === "connected"
      ? `API online · v${health.data.version}`
      : health.status === "disconnected"
        ? "API offline"
        : "Checking API...";

  return (
    <div className="flex items-center gap-2">
      <span
        role="status"
        aria-live="polite"
        title={
          health.status === "disconnected"
            ? `${API_V1_PREFIX}/health unreachable: ${health.message}`
            : `Connected to ${API_V1_PREFIX}/health`
        }
        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${toneClasses}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
        <span>{label}</span>
      </span>

      {health.status === "disconnected" ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border-strong bg-surface px-2 py-1 text-[11px] font-medium text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
          aria-label={`Retry ${API_V1_PREFIX}/health check`}
        >
          <RefreshIcon />
          <span className="hidden sm:inline">Retry</span>
        </button>
      ) : null}
    </div>
  );
}

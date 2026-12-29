import { APP_CONFIG } from "../../config/appConfig";
import type { HealthState } from "../../types/api";
import { BrandMark } from "../ui/BrandMark";
import { MenuIcon } from "../ui/Icons";
import { BackendHealthBadge } from "./BackendHealthBadge";

interface AppHeaderProps {
  health: HealthState;
  onRetryHealth: () => void;
  onOpenMenu: () => void;
  onNavigateHome: () => void;
}

export function AppHeader({
  health,
  onRetryHealth,
  onOpenMenu,
  onNavigateHome,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary lg:hidden"
          >
            <MenuIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold tracking-tight text-text-primary hover:opacity-80"
            title="Return to overview"
          >
            <BrandMark className="h-5 w-5" />
            <span className="truncate">{APP_CONFIG.name}</span>
          </button>

          <span
            aria-hidden="true"
            className="hidden text-border-strong md:inline"
          >
            /
          </span>

          <span className="hidden truncate text-xs text-text-muted md:inline">
            Workspace · {APP_CONFIG.phaseLabel}
          </span>
        </div>

        <BackendHealthBadge health={health} onRetry={onRetryHealth} />
      </div>
    </header>
  );
}

import { useState, type ReactNode } from "react";
import type { HealthState } from "../../types/api";
import type { NavItem, NavRouteId } from "../../types/navigation";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";

interface AppShellProps {
  navItems: readonly NavItem[];
  activeRoute: NavRouteId;
  onSelectRoute: (routeId: NavRouteId) => void;
  onNavigateHome: () => void;
  health: HealthState;
  onRetryHealth: () => void;
  children: ReactNode;
}

export function AppShell({
  navItems,
  activeRoute,
  onSelectRoute,
  onNavigateHome,
  health,
  onRetryHealth,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-text"
      >
        Skip to main content
      </a>

      <AppHeader
        health={health}
        onRetryHealth={onRetryHealth}
        onOpenMenu={() => setMobileMenuOpen(true)}
        onNavigateHome={onNavigateHome}
      />

      <div className="flex min-h-[calc(100vh-3.5rem)]">
        <AppSidebar
          items={navItems}
          activeRoute={activeRoute}
          mobileOpen={mobileMenuOpen}
          onSelect={onSelectRoute}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onNavigateHome={onNavigateHome}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
        >
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

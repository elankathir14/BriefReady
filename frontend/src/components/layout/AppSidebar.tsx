import { useEffect } from "react";
import type { NavItem, NavRouteId } from "../../types/navigation";
import {
  BookOpenIcon,
  CloseIcon,
  FolderIcon,
  LayoutIcon,
  LockIcon,
  PlusSquareIcon,
} from "../ui/Icons";

interface AppSidebarProps {
  items: readonly NavItem[];
  activeRoute: NavRouteId;
  mobileOpen: boolean;
  onSelect: (routeId: NavRouteId) => void;
  onCloseMobile: () => void;
  onNavigateHome: () => void;
}

function NavIcon({ id }: { id: NavItem["id"] }) {
  switch (id) {
    case "workspace":
      return <LayoutIcon className="h-4 w-4" />;
    case "new-analysis":
      return <PlusSquareIcon className="h-4 w-4" />;
    case "saved-briefs":
      return <FolderIcon className="h-4 w-4" />;
    case "how-it-works":
      return <BookOpenIcon className="h-4 w-4" />;
  }
}

function SidebarContent({
  items,
  activeRoute,
  onSelect,
  onCloseMobile,
  onNavigateHome,
  showCloseButton,
}: Omit<AppSidebarProps, "mobileOpen"> & { showCloseButton: boolean }) {
  return (
    <div className="flex h-full flex-col justify-between p-3.5">
      <div>
        <div className="mb-2 flex items-center justify-between px-2.5 pt-1">
          <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Workspace
          </p>
          {showCloseButton ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover hover:text-text-primary"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <nav aria-label="Workspace navigation" className="space-y-0.5">
          {items.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? "bg-surface text-text-primary shadow-[0_1px_2px_rgba(23,23,23,0.06)] ring-1 ring-border"
                    : "text-text-secondary hover:bg-surface-hover/80 hover:text-text-primary"
                }`}
              >
                <span
                  className={`mt-0.5 ${
                    isActive ? "text-text-primary" : "text-text-muted"
                  }`}
                >
                  <NavIcon id={item.id} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{item.label}</span>
                    {item.statusLabel ? (
                      <span className="rounded border border-border-strong bg-surface px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
                        {item.statusLabel}
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-text-muted">
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => {
              onNavigateHome();
              onCloseMobile();
            }}
            className="w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-text-muted transition-colors hover:bg-surface-hover/80 hover:text-text-primary"
          >
            ← Back to overview
          </button>
        </div>
      </div>

      <div className="mt-6 border-t border-border px-2.5 pt-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-text-primary">
          <LockIcon className="h-3.5 w-3.5 text-text-muted" />
          <span>Opt-in local saves</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
          Client messages stay in memory unless you explicitly click Save to
          browser. Avoid saving secrets on shared devices.
        </p>
      </div>
    </div>
  );
}

export function AppSidebar({
  items,
  activeRoute,
  mobileOpen,
  onSelect,
  onCloseMobile,
  onNavigateHome,
}: AppSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface-secondary/60 lg:block">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
          <SidebarContent
            items={items}
            activeRoute={activeRoute}
            onSelect={onSelect}
            onCloseMobile={onCloseMobile}
            onNavigateHome={onNavigateHome}
            showCloseButton={false}
          />
        </div>
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-text-primary/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-surface-secondary shadow-xl">
            <SidebarContent
              items={items}
              activeRoute={activeRoute}
              onSelect={onSelect}
              onCloseMobile={onCloseMobile}
              onNavigateHome={onNavigateHome}
              showCloseButton={true}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}

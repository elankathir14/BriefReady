import { APP_CONFIG } from "../../../config/appConfig";
import { BrandMark } from "../../../components/ui/BrandMark";

interface LandingFooterProps {
  onOpenWorkspace: () => void;
}

export function LandingFooter({ onOpenWorkspace }: LandingFooterProps) {
  return (
    <footer className="border-t border-border bg-surface-secondary/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="max-w-md">
          <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            <BrandMark className="h-5 w-5" />
            <span>{APP_CONFIG.name}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            {APP_CONFIG.shortDescription}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-text-secondary"
        >
          <a href="#how-it-works" className="hover:text-text-primary">
            How It Works
          </a>
          <a href="#features" className="hover:text-text-primary">
            Features
          </a>
          <button
            type="button"
            onClick={onOpenWorkspace}
            className="cursor-pointer hover:text-text-primary"
          >
            Open Workspace
          </button>
        </nav>
      </div>
    </footer>
  );
}

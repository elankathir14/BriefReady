import { APP_CONFIG } from "../../../config/appConfig";
import { BrandMark } from "../../../components/ui/BrandMark";
import { Button } from "../../../components/ui/Button";

interface LandingNavProps {
  onOpenWorkspace: () => void;
}

export function LandingNav({ onOpenWorkspace }: LandingNavProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-text-primary hover:opacity-85"
        >
          <BrandMark className="h-6 w-6" />
          <span>{APP_CONFIG.name}</span>
        </a>

        <nav
          aria-label="Landing navigation"
          className="flex items-center gap-5 sm:gap-7"
        >
          <a
            href="#how-it-works"
            className="hidden text-sm font-medium text-text-secondary transition-colors hover:text-text-primary sm:inline"
          >
            How It Works
          </a>
          <a
            href="#features"
            className="hidden text-sm font-medium text-text-secondary transition-colors hover:text-text-primary sm:inline"
          >
            Features
          </a>
          <Button variant="primary" size="sm" onClick={onOpenWorkspace}>
            Open Workspace
          </Button>
        </nav>
      </div>
    </header>
  );
}

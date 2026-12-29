import { EvidenceDifferentiatorSection } from "./EvidenceDifferentiatorSection";
import { FinalCtaSection } from "./FinalCtaSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { LandingFooter } from "./LandingFooter";
import { LandingHero } from "./LandingHero";
import { LandingNav } from "./LandingNav";
import { ProblemSection } from "./ProblemSection";
import { ProductPreview } from "./ProductPreview";

interface LandingPageProps {
  onOpenWorkspace: () => void;
  onTryExample: () => void;
}

export function LandingPage({
  onOpenWorkspace,
  onTryExample,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-text"
      >
        Skip to main content
      </a>

      <LandingNav onOpenWorkspace={onOpenWorkspace} />

      <main id="landing-main">
        <LandingHero onCreateBrief={onOpenWorkspace} />
        <ProductPreview onTryExample={onTryExample} />
        <ProblemSection />
        <HowItWorksSection />
        <EvidenceDifferentiatorSection />
        <FinalCtaSection onCreateBrief={onOpenWorkspace} />
      </main>

      <LandingFooter onOpenWorkspace={onOpenWorkspace} />
    </div>
  );
}

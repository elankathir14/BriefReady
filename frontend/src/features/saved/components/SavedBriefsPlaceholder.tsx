import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { FolderIcon, LockIcon } from "../../../components/ui/Icons";
import { NoticeBanner } from "../../../components/ui/NoticeBanner";

interface SavedBriefsPlaceholderProps {
  onGoToWorkspace: () => void;
}

export function SavedBriefsPlaceholder({
  onGoToWorkspace,
}: SavedBriefsPlaceholderProps) {
  return (
    <section aria-labelledby="saved-briefs-heading" className="space-y-6">
      <div>
        <p className="text-xs font-medium tracking-wide text-text-muted uppercase">
          Unavailable in Phase 2
        </p>
        <h1
          id="saved-briefs-heading"
          className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-[1.75rem]"
        >
          Saved Briefs
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
          Persistent storage is intentionally disabled. BriefReady AI does not
          save confidential client messages to browser storage or any external
          database automatically.
        </p>
      </div>

      <NoticeBanner tone="info" title="Planned for a future backend phase">
        <p className="flex items-start gap-2">
          <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Once explicit opt-in storage and server-side security controls are
            approved, saved briefs will appear here.
          </span>
        </p>
      </NoticeBanner>

      <EmptyState
        icon={<FolderIcon className="h-5 w-5" />}
        title="No saved briefs yet"
        description="Use the Workspace to inspect the sample request and copy your edited draft brief to the clipboard when needed."
        action={
          <Button variant="primary" size="sm" onClick={onGoToWorkspace}>
            Return to Workspace
          </Button>
        }
      />
    </section>
  );
}

import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import {
  FolderIcon,
  LockIcon,
  TrashIcon,
} from "../../../components/ui/Icons";
import { NoticeBanner } from "../../../components/ui/NoticeBanner";
import { formatTimestamp } from "../../../utils/formatters";
import type { SavedBriefRecord } from "../services/savedBriefsStore";

interface SavedBriefsViewProps {
  records: readonly SavedBriefRecord[];
  storageError: string | null;
  onOpenBrief: (record: SavedBriefRecord) => void;
  onRenameBrief: (id: string, name: string) => void;
  onDeleteBrief: (id: string) => void;
  onClearAll: () => void;
  onGoToWorkspace: () => void;
}

export function SavedBriefsView({
  records,
  storageError,
  onOpenBrief,
  onRenameBrief,
  onDeleteBrief,
  onClearAll,
  onGoToWorkspace,
}: SavedBriefsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <section aria-labelledby="saved-briefs-heading" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-text-muted uppercase">
            Local browser storage (opt-in)
          </p>
          <h1
            id="saved-briefs-heading"
            className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-text-primary sm:text-[1.75rem]"
          >
            Saved Briefs
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Briefs appear here only when you explicitly click{" "}
            <strong>Save to browser</strong>. Nothing is stored automatically.
          </p>
        </div>

        {records.length > 0 ? (
          confirmClearAll ? (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClearAll();
                  setConfirmClearAll(false);
                }}
              >
                Confirm clear all
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmClearAll(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<TrashIcon className="h-3.5 w-3.5" />}
              onClick={() => setConfirmClearAll(true)}
            >
              Clear all
            </Button>
          )
        ) : null}
      </div>

      <NoticeBanner tone="info" title="Stored on this browser/device only">
        <p className="flex items-start gap-2">
          <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            No API keys or credentials are ever stored. Avoid saving
            confidential client information on shared or public devices.
          </span>
        </p>
      </NoticeBanner>

      {storageError ? (
        <NoticeBanner tone="warning" title="Storage notice">
          <p>{storageError}</p>
        </NoticeBanner>
      ) : null}

      {records.length === 0 ? (
        <EmptyState
          icon={<FolderIcon className="h-5 w-5" />}
          title="No saved briefs yet"
          description="Analyse a client request in the Workspace, then click Save to browser inside the Editable project brief to store it locally."
          action={
            <Button variant="primary" size="sm" onClick={onGoToWorkspace}>
              Open Workspace
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border border-y border-border bg-surface">
          {records.map((record) => {
            const isEditing = editingId === record.id;
            const isConfirmingDelete = confirmDeleteId === record.id;
            return (
              <li key={record.id} className="px-4 py-4 sm:px-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`rename-${record.id}`}
                          className="sr-only"
                        >
                          New name for saved brief
                        </label>
                        <input
                          id={`rename-${record.id}`}
                          type="text"
                          value={draftName}
                          onChange={(event) => setDraftName(event.target.value)}
                          className="w-full max-w-xs rounded-md border border-border-strong bg-canvas px-2.5 py-1.5 text-sm text-text-primary focus:border-accent focus:bg-surface"
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            onRenameBrief(record.id, draftName);
                            setEditingId(null);
                          }}
                        >
                          Save name
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className="truncate text-sm font-semibold text-text-primary">
                          {record.name}
                        </p>
                        <p className="mt-0.5 text-xs text-text-muted">
                          {record.analysis.isSampleData
                            ? "Sample mock brief"
                            : `Live (${record.analysis.providerName ?? "AI"})`}{" "}
                          · Updated {formatTimestamp(record.updatedAt)} ·{" "}
                          {record.brief.confirmedScope.length} confirmed scope
                          items
                        </p>
                      </>
                    )}
                  </div>

                  {!isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onOpenBrief(record)}
                      >
                        Open
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditingId(record.id);
                          setDraftName(record.name);
                        }}
                      >
                        Rename
                      </Button>
                      {isConfirmingDelete ? (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              onDeleteBrief(record.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Confirm delete
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<TrashIcon className="h-3.5 w-3.5" />}
                          onClick={() => setConfirmDeleteId(record.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

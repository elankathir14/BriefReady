import { useState } from "react";
import { Badge, ClassificationBadge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import {
  CopyIcon,
  FileTextIcon,
  FolderIcon,
  InfoIcon,
  RotateCcwIcon,
} from "../../../components/ui/Icons";
import type {
  BriefListKey,
  BriefTextField,
  ProjectBrief,
} from "../../../types/brief";
import { formatBriefAsPlainText } from "../../../utils/briefBuilder";
import {
  downloadBriefAsMarkdown,
  downloadBriefAsPlainText,
  openPrintableBriefPdf,
} from "../../../utils/briefExport";
import { BriefListEditor } from "./BriefListEditor";

interface EditableBriefPreviewProps {
  brief: ProjectBrief;
  isDirty: boolean;
  isSampleData: boolean;
  onUpdateField: (field: BriefTextField, value: string) => void;
  onUpdateListItem: (listKey: BriefListKey, index: number, value: string) => void;
  onAddListItem: (listKey: BriefListKey) => void;
  onRemoveListItem: (listKey: BriefListKey, index: number) => void;
  onReset: () => void;
  onSaveToBrowser: (name: string) => void;
  onNotify: (tone: "success" | "error", text: string) => void;
}

const OPEN_DETAIL_FIELDS: readonly {
  readonly key: BriefTextField;
  readonly label: string;
}[] = [
  { key: "constraints", label: "Constraints" },
  { key: "budget", label: "Budget" },
  { key: "timeline", label: "Timeline" },
  { key: "pageCount", label: "Total number of pages" },
  { key: "contentResponsibilities", label: "Content responsibilities" },
  { key: "acceptanceCriteria", label: "Acceptance criteria" },
];

export function EditableBriefPreview({
  brief,
  isDirty,
  isSampleData,
  onUpdateField,
  onUpdateListItem,
  onAddListItem,
  onRemoveListItem,
  onReset,
  onSaveToBrowser,
  onNotify,
}: EditableBriefPreviewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleCopy = async () => {
    const content = formatBriefAsPlainText(brief, isSampleData);
    try {
      await navigator.clipboard.writeText(content);
      onNotify("success", "Complete brief copied to clipboard.");
    } catch {
      onNotify(
        "error",
        "Clipboard access was blocked. Select and copy the text manually."
      );
    }
  };

  const handlePrintPdf = () => {
    const opened = openPrintableBriefPdf(brief, isSampleData);
    if (opened) {
      onNotify(
        "success",
        "Opened print-friendly brief. Choose 'Save as PDF' in the print dialog."
      );
    } else {
      onNotify(
        "error",
        "Pop-up blocked. Allow pop-ups for this site to print or save as PDF."
      );
    }
  };

  return (
    <section
      className="border-t border-border-strong pt-6"
      aria-labelledby="editable-brief-heading"
    >
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <FileTextIcon className="h-4 w-4 text-text-primary" />
            <h3
              id="editable-brief-heading"
              className="text-base font-semibold text-text-primary"
            >
              Editable project brief
            </h3>
            {isSampleData ? (
              <Badge
                className="border-unclear-border bg-unclear-bg text-unclear-text"
                icon={<InfoIcon className="h-3.5 w-3.5 text-unclear" />}
              >
                Sample draft
              </Badge>
            ) : null}
            {isDirty ? (
              <Badge className="border-accent-border bg-accent-soft text-accent">
                User-edited (source analysis unchanged)
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-text-muted">
            Edits stay in memory unless you click Save to browser. Unknown items
            remain TBD until confirmed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {confirmingReset ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onReset();
                  setConfirmingReset(false);
                  onNotify("success", "Brief reset to analysis baseline.");
                }}
              >
                Confirm reset
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmingReset(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcwIcon className="h-3.5 w-3.5" />}
              onClick={() => setConfirmingReset(true)}
              disabled={!isDirty}
            >
              Reset draft
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FolderIcon className="h-3.5 w-3.5" />}
            onClick={() => onSaveToBrowser(brief.title)}
          >
            Save to browser
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              downloadBriefAsMarkdown(brief, isSampleData);
              onNotify("success", "Downloaded Markdown brief (.md).");
            }}
          >
            Export .md
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              downloadBriefAsPlainText(brief, isSampleData);
              onNotify("success", "Downloaded plain-text brief (.txt).");
            }}
          >
            Export .txt
          </Button>
          <Button variant="secondary" size="sm" onClick={handlePrintPdf}>
            Print / PDF
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<CopyIcon className="h-3.5 w-3.5" />}
            onClick={() => void handleCopy()}
          >
            Copy brief
          </Button>
        </div>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="brief-title"
              className="block text-xs font-semibold text-text-primary"
            >
              Project title
            </label>
            <input
              id="brief-title"
              type="text"
              value={brief.title}
              onChange={(event) => onUpdateField("title", event.target.value)}
              className="w-full rounded-md border border-border bg-canvas/50 px-3 py-2 text-sm font-medium text-text-primary focus:border-accent focus:bg-surface"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="brief-summary"
              className="block text-xs font-semibold text-text-primary"
            >
              Project overview
            </label>
            <textarea
              id="brief-summary"
              rows={2}
              value={brief.summary}
              onChange={(event) => onUpdateField("summary", event.target.value)}
              className="w-full resize-y rounded-md border border-border bg-canvas/50 px-3 py-2 text-sm leading-relaxed text-text-primary focus:border-accent focus:bg-surface"
            />
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <BriefListEditor
            idPrefix="brief-objectives"
            label="Objectives"
            classification="confirmed"
            items={brief.objectives}
            addLabel="Add objective"
            placeholder="Describe a confirmed project objective"
            onChangeItem={(index, value) =>
              onUpdateListItem("objectives", index, value)
            }
            onAddItem={() => onAddListItem("objectives")}
            onRemoveItem={(index) => onRemoveListItem("objectives", index)}
          />

          <BriefListEditor
            idPrefix="brief-confirmed"
            label="Confirmed requirements & scope"
            classification="confirmed"
            items={brief.confirmedScope}
            addLabel="Add scope item"
            placeholder="Add a confirmed scope item backed by client agreement"
            onChangeItem={(index, value) =>
              onUpdateListItem("confirmedScope", index, value)
            }
            onAddItem={() => onAddListItem("confirmedScope")}
            onRemoveItem={(index) => onRemoveListItem("confirmedScope", index)}
          />

          <BriefListEditor
            idPrefix="brief-deliverables"
            label="Confirmed deliverables"
            classification="confirmed"
            items={brief.deliverables}
            addLabel="Add deliverable"
            placeholder="Add an agreed deliverable"
            onChangeItem={(index, value) =>
              onUpdateListItem("deliverables", index, value)
            }
            onAddItem={() => onAddListItem("deliverables")}
            onRemoveItem={(index) => onRemoveListItem("deliverables", index)}
          />

          <BriefListEditor
            idPrefix="brief-unclear"
            label="Unresolved / items needing clarification"
            classification="unclear"
            items={brief.itemsNeedingClarification}
            addLabel="Add unclear item"
            placeholder="Describe an ambiguous requirement pending client input"
            onChangeItem={(index, value) =>
              onUpdateListItem("itemsNeedingClarification", index, value)
            }
            onAddItem={() => onAddListItem("itemsNeedingClarification")}
            onRemoveItem={(index) =>
              onRemoveListItem("itemsNeedingClarification", index)
            }
          />
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">
              Constraints &amp; open project details
            </span>
            <ClassificationBadge classification="missing" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {OPEN_DETAIL_FIELDS.map((field) => {
              const fieldId = `brief-field-${field.key}`;
              return (
                <div key={field.key} className="space-y-1.5">
                  <label
                    htmlFor={fieldId}
                    className="block text-xs font-medium text-text-secondary"
                  >
                    {field.label}
                  </label>
                  <input
                    id={fieldId}
                    type="text"
                    value={brief[field.key]}
                    onChange={(event) =>
                      onUpdateField(field.key, event.target.value)
                    }
                    className="w-full rounded-md border border-border bg-canvas/50 px-3 py-2 text-sm text-text-primary focus:border-accent focus:bg-surface"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <BriefListEditor
            idPrefix="brief-questions"
            label="Clarification questions (snapshot)"
            classification="unclear"
            items={brief.clarificationQuestions}
            addLabel="Add question"
            placeholder="Add a follow-up question for the client"
            onChangeItem={(index, value) =>
              onUpdateListItem("clarificationQuestions", index, value)
            }
            onAddItem={() => onAddListItem("clarificationQuestions")}
            onRemoveItem={(index) =>
              onRemoveListItem("clarificationQuestions", index)
            }
          />

          <div className="space-y-1.5">
            <label
              htmlFor="brief-additional-notes"
              className="block text-xs font-semibold text-text-primary"
            >
              Additional discovery notes
            </label>
            <textarea
              id="brief-additional-notes"
              rows={3}
              value={brief.additionalNotes}
              placeholder="Record confirmed answers from follow-up emails or calls..."
              onChange={(event) =>
                onUpdateField("additionalNotes", event.target.value)
              }
              className="w-full resize-y rounded-md border border-border bg-canvas/50 px-3 py-2 text-sm leading-relaxed text-text-primary placeholder:text-text-muted focus:border-accent focus:bg-surface"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

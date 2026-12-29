import { ClassificationBadge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { PlusIcon, TrashIcon } from "../../../components/ui/Icons";
import type { RequirementClassification } from "../../../types/analysis";

interface BriefListEditorProps {
  idPrefix: string;
  label: string;
  classification: RequirementClassification;
  items: readonly string[];
  addLabel: string;
  placeholder: string;
  onChangeItem: (index: number, value: string) => void;
  onAddItem: () => void;
  onRemoveItem: (index: number) => void;
}

export function BriefListEditor({
  idPrefix,
  label,
  classification,
  items,
  addLabel,
  placeholder,
  onChangeItem,
  onAddItem,
  onRemoveItem,
}: BriefListEditorProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-text-primary">{label}</span>
          <ClassificationBadge classification={classification} />
        </div>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<PlusIcon className="h-3.5 w-3.5" />}
          onClick={onAddItem}
        >
          {addLabel}
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="border-t border-dashed border-border-strong pt-3 text-xs text-text-muted">
          No items listed yet.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={`${idPrefix}-${index}`} className="flex items-center gap-2">
              <label htmlFor={`${idPrefix}-${index}`} className="sr-only">
                {label} item {index + 1}
              </label>
              <input
                id={`${idPrefix}-${index}`}
                type="text"
                value={item}
                placeholder={placeholder}
                onChange={(event) => onChangeItem(index, event.target.value)}
                className="w-full rounded-md border border-border bg-canvas/50 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:bg-surface"
              />
              <button
                type="button"
                onClick={() => onRemoveItem(index)}
                aria-label={`Remove ${label} item ${index + 1}`}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-text-muted hover:border-missing-border hover:bg-missing-bg hover:text-missing-text"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

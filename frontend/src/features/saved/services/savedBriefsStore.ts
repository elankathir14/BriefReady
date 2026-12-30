import type { AnalysisResult, Deliverable } from "../../../types/analysis";
import type { ProjectBrief } from "../../../types/brief";

export interface SavedBriefRecord {
  readonly id: string;
  readonly name: string;
  readonly savedAt: string;
  readonly updatedAt: string;
  readonly brief: ProjectBrief;
  readonly analysis: AnalysisResult;
  readonly deliverables: Deliverable[];
}

const STORAGE_KEY = "briefready.savedBriefs.v1";

function isValidRecord(value: unknown): value is SavedBriefRecord {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Partial<SavedBriefRecord>;
  return (
    typeof r.id === "string" &&
    typeof r.name === "string" &&
    typeof r.savedAt === "string" &&
    typeof r.updatedAt === "string" &&
    typeof r.brief === "object" &&
    r.brief !== null &&
    typeof r.analysis === "object" &&
    r.analysis !== null &&
    Array.isArray(r.deliverables)
  );
}

export function loadSavedBriefs(): {
  records: SavedBriefRecord[];
  error: string | null;
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { records: [], error: null };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        records: [],
        error: "Stored briefs data was corrupted and could not be read.",
      };
    }
    const valid = parsed.filter(isValidRecord);
    const corrupted = valid.length !== parsed.length;
    return {
      records: valid,
      error: corrupted
        ? "Some corrupted saved entries were skipped safely."
        : null,
    };
  } catch {
    return {
      records: [],
      error:
        "Browser storage is unavailable or contains unreadable data. Saved briefs are disabled for this session.",
    };
  }
}

export function persistSavedBriefs(
  records: readonly SavedBriefRecord[]
): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

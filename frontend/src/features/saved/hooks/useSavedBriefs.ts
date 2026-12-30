import { useCallback, useEffect, useState } from "react";
import type { AnalysisResult, Deliverable } from "../../../types/analysis";
import type { ProjectBrief } from "../../../types/brief";
import {
  loadSavedBriefs,
  persistSavedBriefs,
  type SavedBriefRecord,
} from "../services/savedBriefsStore";

export function useSavedBriefs() {
  const [records, setRecords] = useState<SavedBriefRecord[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadSavedBriefs();
    setRecords(loaded.records);
    setStorageError(loaded.error);
  }, []);

  const saveBrief = useCallback(
    (
      name: string,
      brief: ProjectBrief,
      analysis: AnalysisResult,
      deliverables: readonly Deliverable[]
    ): boolean => {
      const now = new Date().toISOString();
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `brief-${Date.now()}`;
      const record: SavedBriefRecord = {
        id,
        name: name.trim() || brief.title.trim() || "Untitled Brief",
        savedAt: now,
        updatedAt: now,
        brief: { ...brief },
        analysis: { ...analysis },
        deliverables: deliverables.map((d) => ({ ...d })),
      };
      const next = [record, ...records];
      if (!persistSavedBriefs(next)) {
        setStorageError(
          "Could not save to browser storage (quota exceeded or blocked)."
        );
        return false;
      }
      setRecords(next);
      setStorageError(null);
      return true;
    },
    [records]
  );

  const renameBrief = useCallback(
    (id: string, newName: string): boolean => {
      const trimmed = newName.trim();
      if (!trimmed) return false;
      const now = new Date().toISOString();
      const next = records.map((item) =>
        item.id === id ? { ...item, name: trimmed, updatedAt: now } : item
      );
      if (!persistSavedBriefs(next)) {
        setStorageError("Could not update saved brief in browser storage.");
        return false;
      }
      setRecords(next);
      return true;
    },
    [records]
  );

  const deleteBrief = useCallback(
    (id: string): boolean => {
      const next = records.filter((item) => item.id !== id);
      if (!persistSavedBriefs(next)) {
        setStorageError("Could not delete brief from browser storage.");
        return false;
      }
      setRecords(next);
      return true;
    },
    [records]
  );

  const clearAllBriefs = useCallback((): boolean => {
    if (!persistSavedBriefs([])) {
      setStorageError("Could not clear browser storage.");
      return false;
    }
    setRecords([]);
    return true;
  }, []);

  return {
    records,
    storageError,
    saveBrief,
    renameBrief,
    deleteBrief,
    clearAllBriefs,
  };
}

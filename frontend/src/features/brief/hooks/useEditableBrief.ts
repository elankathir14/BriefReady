import { useCallback, useEffect, useState } from "react";
import type { AnalysisResult } from "../../../types/analysis";
import type { BriefTextField, ProjectBrief } from "../../../types/brief";
import { buildInitialBrief } from "../../../utils/briefBuilder";

export function useEditableBrief(analysis: AnalysisResult | null) {
  const [brief, setBrief] = useState<ProjectBrief | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!analysis) {
      setBrief(null);
      setIsDirty(false);
      return;
    }

    if (analysis.brief) {
      setBrief({
        ...analysis.brief,
        confirmedScope: [...analysis.brief.confirmedScope],
        itemsNeedingClarification: [...analysis.brief.itemsNeedingClarification],
      });
      setIsDirty(false);
      return;
    }

    setBrief(buildInitialBrief(analysis));
    setIsDirty(false);
  }, [analysis]);

  const updateField = useCallback(
    (field: BriefTextField, value: string) => {
      setBrief((current) => {
        if (!current) return current;
        return { ...current, [field]: value };
      });
      setIsDirty(true);
    },
    []
  );

  const updateListItem = useCallback(
    (
      listKey: "confirmedScope" | "itemsNeedingClarification",
      index: number,
      value: string
    ) => {
      setBrief((current) => {
        if (!current) return current;
        const nextList = current[listKey].map((item, i) =>
          i === index ? value : item
        );
        return { ...current, [listKey]: nextList };
      });
      setIsDirty(true);
    },
    []
  );

  const addListItem = useCallback(
    (listKey: "confirmedScope" | "itemsNeedingClarification") => {
      setBrief((current) => {
        if (!current) return current;
        return { ...current, [listKey]: [...current[listKey], ""] };
      });
      setIsDirty(true);
    },
    []
  );

  const removeListItem = useCallback(
    (
      listKey: "confirmedScope" | "itemsNeedingClarification",
      index: number
    ) => {
      setBrief((current) => {
        if (!current) return current;
        return {
          ...current,
          [listKey]: current[listKey].filter((_, i) => i !== index),
        };
      });
      setIsDirty(true);
    },
    []
  );

  const resetBrief = useCallback(() => {
    if (!analysis) return;
    if (analysis.brief) {
      setBrief({
        ...analysis.brief,
        confirmedScope: [...analysis.brief.confirmedScope],
        itemsNeedingClarification: [...analysis.brief.itemsNeedingClarification],
      });
      setIsDirty(false);
      return;
    }

    setBrief(buildInitialBrief(analysis));
    setIsDirty(false);
  }, [analysis]);

  return {
    brief,
    isDirty,
    updateField,
    updateListItem,
    addListItem,
    removeListItem,
    resetBrief,
  };
}

import { useCallback, useEffect, useState } from "react";
import type { AnalysisResult } from "../../../types/analysis";
import type {
  BriefListKey,
  BriefTextField,
  ProjectBrief,
} from "../../../types/brief";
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

    setBrief(buildInitialBrief(analysis));
    setIsDirty(false);
  }, [analysis]);

  const loadBrief = useCallback((nextBrief: ProjectBrief) => {
    setBrief({
      ...nextBrief,
      objectives: [...nextBrief.objectives],
      confirmedScope: [...nextBrief.confirmedScope],
      deliverables: [...nextBrief.deliverables],
      itemsNeedingClarification: [...nextBrief.itemsNeedingClarification],
      clarificationQuestions: [...nextBrief.clarificationQuestions],
    });
    setIsDirty(false);
  }, []);

  const updateField = useCallback((field: BriefTextField, value: string) => {
    setBrief((current) => {
      if (!current) return current;
      return { ...current, [field]: value };
    });
    setIsDirty(true);
  }, []);

  const updateListItem = useCallback(
    (listKey: BriefListKey, index: number, value: string) => {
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

  const addListItem = useCallback((listKey: BriefListKey) => {
    setBrief((current) => {
      if (!current) return current;
      return { ...current, [listKey]: [...current[listKey], ""] };
    });
    setIsDirty(true);
  }, []);

  const removeListItem = useCallback((listKey: BriefListKey, index: number) => {
    setBrief((current) => {
      if (!current) return current;
      return {
        ...current,
        [listKey]: current[listKey].filter((_, i) => i !== index),
      };
    });
    setIsDirty(true);
  }, []);

  const resetBrief = useCallback(() => {
    if (!analysis) return;
    setBrief(buildInitialBrief(analysis));
    setIsDirty(false);
  }, [analysis]);

  return {
    brief,
    isDirty,
    loadBrief,
    updateField,
    updateListItem,
    addListItem,
    removeListItem,
    resetBrief,
  };
}

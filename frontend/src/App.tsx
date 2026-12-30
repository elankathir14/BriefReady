import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import {
  ToastNotification,
  type ToastMessage,
} from "./components/ui/ToastNotification";
import { UI_TIMINGS } from "./config/appConfig";
import { AnalysisResultsView } from "./features/analysis/components/AnalysisResultsView";
import {
  AnalysisEmptyState,
  AnalysisErrorState,
  AnalysisLoadingState,
} from "./features/analysis/components/AnalysisStateView";
import { RequestInputPanel } from "./features/analysis/components/RequestInputPanel";
import { useBackendHealth } from "./features/analysis/hooks/useBackendHealth";
import { useRequestAnalysis } from "./features/analysis/hooks/useRequestAnalysis";
import { EditableBriefPreview } from "./features/brief/components/EditableBriefPreview";
import { useEditableBrief } from "./features/brief/hooks/useEditableBrief";
import { HowItWorksView } from "./features/guide/components/HowItWorksView";
import { LandingPage } from "./features/landing/components/LandingPage";
import { SavedBriefsView } from "./features/saved/components/SavedBriefsView";
import { useSavedBriefs } from "./features/saved/hooks/useSavedBriefs";
import type { SavedBriefRecord } from "./features/saved/services/savedBriefsStore";
import { SAMPLE_CLIENT_REQUEST } from "./mocks/sampleAnalysis";
import { httpAnalysisService } from "./services/httpAnalysisService";
import type { NavItem, NavRouteId } from "./types/navigation";

const WORKSPACE_NAV_ITEMS: readonly NavItem[] = [
  {
    id: "workspace",
    label: "Workspace",
    description: "Analyse requests & briefs",
  },
  {
    id: "new-analysis",
    label: "New Analysis",
    description: "Start a fresh review",
  },
  {
    id: "saved-briefs",
    label: "Saved Briefs",
    description: "Explicit local saves",
  },
  {
    id: "how-it-works",
    label: "How It Works",
    description: "Workflow & evidence rules",
  },
];

export default function App() {
  const [activeRoute, setActiveRoute] = useState<NavRouteId>("landing");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);

  const { health, retry: retryHealth } = useBackendHealth();
  const analysis = useRequestAnalysis(httpAnalysisService);
  const editableBrief = useEditableBrief(analysis.result);
  const savedBriefs = useSavedBriefs();

  const showToast = useCallback((tone: "success" | "error", text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, tone, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, UI_TIMINGS.toastDurationMs);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const focusRequestInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, []);

  const openWorkspace = useCallback(() => {
    setActiveRoute("workspace");
    scrollToTop();
    focusRequestInput();
  }, [focusRequestInput, scrollToTop]);

  const navigateHome = useCallback(() => {
    setActiveRoute("landing");
    scrollToTop();
  }, [scrollToTop]);

  const handleSelectRoute = useCallback(
    (routeId: NavRouteId) => {
      if (routeId === "new-analysis") {
        analysis.clearAll();
        setActiveRoute("workspace");
        scrollToTop();
        focusRequestInput();
        return;
      }
      setActiveRoute(routeId);
      scrollToTop();
    },
    [analysis, focusRequestInput, scrollToTop]
  );

  const handleLoadExample = useCallback(() => {
    analysis.loadExample();
    setActiveRoute("workspace");
    focusRequestInput();
  }, [analysis, focusRequestInput]);

  const handleTryExampleFromLanding = useCallback(() => {
    analysis.loadExample();
    setActiveRoute("workspace");
    scrollToTop();
    void analysis.analyse(SAMPLE_CLIENT_REQUEST);
  }, [analysis, scrollToTop]);

  const handleSaveBrief = useCallback(
    (name: string) => {
      if (!editableBrief.brief || !analysis.result) return;
      const ok = savedBriefs.saveBrief(
        name,
        editableBrief.brief,
        analysis.result,
        analysis.deliverables
      );
      if (ok) {
        showToast("success", "Brief saved to this browser.");
      } else {
        showToast("error", "Could not save brief to browser storage.");
      }
    },
    [analysis.deliverables, analysis.result, editableBrief.brief, savedBriefs, showToast]
  );

  const handleOpenSavedBrief = useCallback(
    (record: SavedBriefRecord) => {
      analysis.hydrateAnalysis(record.analysis, record.deliverables);
      // Defer brief hydration one frame after analysis result effect resets baseline.
      window.requestAnimationFrame(() => {
        editableBrief.loadBrief(record.brief);
      });
      setActiveRoute("workspace");
      scrollToTop();
      showToast("success", `Opened "${record.name}".`);
    },
    [analysis, editableBrief, scrollToTop, showToast]
  );

  if (activeRoute === "landing") {
    return (
      <>
        <LandingPage
          onOpenWorkspace={openWorkspace}
          onTryExample={handleTryExampleFromLanding}
        />
        <ToastNotification toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <AppShell
      navItems={WORKSPACE_NAV_ITEMS}
      activeRoute={activeRoute}
      onSelectRoute={handleSelectRoute}
      onNavigateHome={navigateHome}
      health={health}
      onRetryHealth={retryHealth}
    >
      {activeRoute === "workspace" ? (
        <div className="space-y-8">
          <RequestInputPanel
            requestText={analysis.requestText}
            validationError={analysis.validationError}
            isLoading={analysis.status === "loading"}
            serviceMode={analysis.serviceMode}
            lastResultMode={analysis.result?.mode}
            lastProviderLabel={
              analysis.result
                ? `${analysis.result.providerName ?? "provider"} (${analysis.result.modelLabel})`
                : undefined
            }
            textareaRef={textareaRef}
            onChangeText={analysis.setRequestText}
            onAnalyse={() => void analysis.analyse()}
            onClear={analysis.clearAll}
            onLoadExample={handleLoadExample}
          />

          {analysis.status === "idle" ? (
            <AnalysisEmptyState onLoadExample={handleLoadExample} />
          ) : null}

          {analysis.status === "loading" ? <AnalysisLoadingState /> : null}

          {analysis.status === "error" && analysis.error ? (
            <AnalysisErrorState
              error={analysis.error}
              onLoadExample={handleLoadExample}
              onClear={analysis.clearAll}
            />
          ) : null}

          {analysis.status === "success" &&
          analysis.result &&
          editableBrief.brief ? (
            <AnalysisResultsView
              analysis={analysis.result}
              deliverables={analysis.deliverables}
              onToggleDeliverable={analysis.toggleDeliverable}
              onResetDeliverableChecks={analysis.resetDeliverableChecks}
              onNotify={showToast}
              briefSection={
                <EditableBriefPreview
                  brief={editableBrief.brief}
                  isDirty={editableBrief.isDirty}
                  isSampleData={analysis.result.isSampleData}
                  onUpdateField={editableBrief.updateField}
                  onUpdateListItem={editableBrief.updateListItem}
                  onAddListItem={editableBrief.addListItem}
                  onRemoveListItem={editableBrief.removeListItem}
                  onReset={editableBrief.resetBrief}
                  onSaveToBrowser={handleSaveBrief}
                  onNotify={showToast}
                />
              }
            />
          ) : null}
        </div>
      ) : null}

      {activeRoute === "saved-briefs" ? (
        <SavedBriefsView
          records={savedBriefs.records}
          storageError={savedBriefs.storageError}
          onOpenBrief={handleOpenSavedBrief}
          onRenameBrief={(id, name) => {
            if (savedBriefs.renameBrief(id, name)) {
              showToast("success", "Saved brief renamed.");
            }
          }}
          onDeleteBrief={(id) => {
            if (savedBriefs.deleteBrief(id)) {
              showToast("success", "Saved brief deleted.");
            }
          }}
          onClearAll={() => {
            if (savedBriefs.clearAllBriefs()) {
              showToast("success", "All saved briefs cleared.");
            }
          }}
          onGoToWorkspace={() => setActiveRoute("workspace")}
        />
      ) : null}

      {activeRoute === "how-it-works" ? (
        <HowItWorksView onStartWorkspace={() => setActiveRoute("workspace")} />
      ) : null}

      <ToastNotification toast={toast} onDismiss={dismissToast} />
    </AppShell>
  );
}

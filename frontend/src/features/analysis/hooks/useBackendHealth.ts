import { useEffect, useState } from "react";
import { fetchHealth } from "../../../services/api";
import type { HealthState } from "../../../types/api";

export function useBackendHealth() {
  const [health, setHealth] = useState<HealthState>({ status: "checking" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setHealth({ status: "checking" });

    fetchHealth(controller.signal)
      .then((data) => {
        setHealth({ status: "connected", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : "Unable to reach backend API";
        setHealth({ status: "disconnected", message });
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = () => setAttempt((prev) => prev + 1);

  return { health, retry };
}

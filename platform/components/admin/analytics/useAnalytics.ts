"use client";

import { useEffect, useState, useCallback } from "react";
import type { AnalyticsDateFilter } from "@/lib/analytics/types";

async function query(module: string, filter: AnalyticsDateFilter, signal: AbortSignal) {
  const params = new URLSearchParams({ module, filter });
  const response = await fetch("/api/admin/analytics?" + params, { signal, cache: "no-store" });
  if (!response.ok) throw Error("Analytics unavailable");
  const json = await response.json();
  if (!json.ok) throw Error("Analytics unavailable");
  return json.data;
}

export function useAnalytics<T>(module: string, filter: AnalyticsDateFilter, initial: T) {
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion(n => n + 1), []);
  const [active, setActive] = useState<number>();
  const [result, setResult] = useState<{ filter: AnalyticsDateFilter; data: T }>();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setFailed(false);
    query(module, filter, signal).then(data => {
      if (signal.aborted) return;
      setResult({ filter, data });
      if (typeof data?.activeVisitorsNow === "number") setActive(data.activeVisitorsNow);
    }).catch(() => {
      if (!signal.aborted) setFailed(true);
    }).finally(() => {
      if (!signal.aborted) setLoading(false);
    });

    let pending = false;
    async function updateActive() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const count = await query("active", "today", signal);
        if (!signal.aborted) setActive(count);
      } catch {
        if (!signal.aborted) setActive(undefined);
      } finally {
        pending = false;
      }
    }
    if (module !== "overview" && module !== "traffic") void updateActive();
    const timer = window.setInterval(updateActive, 60000);
    document.addEventListener("visibilitychange", updateActive);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", updateActive);
    };
  }, [module, filter, version]);

  return { active, loading, failed, refresh, data: result?.filter === filter ? result.data : initial };
}

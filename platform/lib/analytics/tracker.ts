/**
 * lib/analytics/tracker.ts
 *
 * First-party client-side analytics tracker for Lunar Eyewear.
 * - Anonymous, privacy-safe visitor ID (no fingerprinting, no raw IP permanent storage)
 * - Session ID with 30-minute inactivity sliding expiration
 * - Active engagement time tracking (pauses on tab hidden / blur)
 * - Scroll depth milestones: 25%, 50%, 75%, 90%, 100% (max 1x per page per session)
 * - Section visibility tracking via IntersectionObserver
 * - Click tracking via data-analytics-id attribute
 * - Consent-respecting (checks isy_cookie_consent_v1)
 */

import { canTrack, privatePage, readConsent } from "./consent";

export const VISITOR_KEY = "isy_vid";
export const SESSION_KEY = "isy_sid";
export const LAST_ACTIVE_KEY = "isy_last_act";
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").substring(0, 16)}`;
  }
  return `${prefix}_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let vid = localStorage.getItem(VISITOR_KEY);
    if (!vid) {
      vid = generateId("v");
      localStorage.setItem(VISITOR_KEY, vid);
    }
    return vid;
  } catch {
    return "anon_visitor";
  }
}

export function getOrCreateSessionId(): { sessionId: string; isNewSession: boolean } {
  if (typeof window === "undefined") return { sessionId: "server", isNewSession: false };
  try {
    const now = Date.now();
    const lastActive = parseInt(localStorage.getItem(LAST_ACTIVE_KEY) || "0", 10);
    let sid = localStorage.getItem(SESSION_KEY);
    let isNewSession = false;

    if (!sid || !lastActive || now - lastActive > SESSION_TIMEOUT_MS) {
      sid = generateId("s");
      localStorage.setItem(SESSION_KEY, sid);
      isNewSession = true;
    }

    localStorage.setItem(LAST_ACTIVE_KEY, now.toString());
    return { sessionId: sid, isNewSession };
  } catch {
    return { sessionId: "anon_session", isNewSession: false };
  }
}

export function detectDevice(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/i.test(ua) || (w >= 768 && w < 1024)) {
    return "tablet";
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|kindle/i.test(ua) || w < 768) {
    return "mobile";
  }
  return "desktop";
}

export function detectTrafficSource(): string {
  if (typeof window === "undefined") return "direct";
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || params.get("source");
    if (utmSource) return utmSource.toLowerCase();

    const ref = document.referrer;
    if (!ref) return "direct";

    const refHost = new URL(ref).hostname.toLowerCase();
    if (refHost.includes("google")) return "google";
    if (refHost.includes("instagram")) return "instagram";
    if (refHost.includes("tiktok")) return "tiktok";
    if (refHost.includes("whatsapp") || refHost.includes("wa.me")) return "whatsapp";
    if (refHost.includes("facebook") || refHost.includes("fb.com")) return "facebook";
    if (refHost.includes(window.location.hostname)) return "internal";

    return "referral";
  } catch {
    return "direct";
  }
}

export interface TrackPayload {
  eventName: string;
  pagePath: string;
  elementId?: string;
  elementText?: string;
  sectionId?: string;
  scrollDepth?: number;
  metadata?: Record<string, unknown>;
}

// In-memory batch queue to coalesce multiple events into a single serverless call
let eventQueue: Record<string, unknown>[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let unloadListenersAttached = false;
const BATCH_FLUSH_DELAY_MS = 5000;
const MAX_BATCH_SIZE = 10;

export function flushAnalyticsQueue(useBeacon = false): void {
  if (typeof window === "undefined" || eventQueue.length === 0) return;

  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  if (readConsent() !== "accepted") { eventQueue.length = 0; return; }
  const batch = eventQueue.splice(0, eventQueue.length);
  const body = JSON.stringify(batch.length === 1 ? batch[0] : batch);

  if (useBeacon && navigator.sendBeacon) {
    try {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/collect", blob)) return;
    } catch {
      // Fall through to fetch
    }
  }

  fetch("/api/analytics/collect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).then(response => {
    if (!response.ok) throw Error("Telemetry unavailable");
  }).catch(() => {
    if (readConsent() !== "accepted") return;
    eventQueue = [...batch,...eventQueue].slice(-40);
    if (!flushTimer) flushTimer = setTimeout(() => flushAnalyticsQueue(),15000);
  });
}

function ensureUnloadFlushListeners(): void {
  if (typeof window === "undefined" || unloadListenersAttached) return;
  unloadListenersAttached = true;

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushAnalyticsQueue(true);
    }
  });
  window.addEventListener("pagehide", () => {
    flushAnalyticsQueue(true);
  });
}

/**
 * Dispatch analytics event to /api/analytics/collect (batched to minimize Fluid CPU)
 */
export async function sendAnalyticsEvent(payload: TrackPayload): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    if (!canTrack() || privatePage(payload.pagePath)) return;
    ensureUnloadFlushListeners();

    const visitorId = getOrCreateVisitorId();
    const { sessionId } = getOrCreateSessionId();
    const device = detectDevice();
    const source = detectTrafficSource();
    const eventId = `ev_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    eventQueue.push({
      consent: "accepted",
      eventId,
      sessionId,
      visitorId,
      eventName: payload.eventName,
      pagePath: location.hostname.startsWith("promo.") ? "/promo" + (payload.pagePath === "/" ? "" : payload.pagePath) : payload.pagePath,
      elementId: payload.elementId,
      elementText: payload.elementText,
      sectionId: payload.sectionId,
      scrollDepth: payload.scrollDepth,
      metadata: {
        ...payload.metadata,
        device,
        trafficSource: source,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
      },
      occurredAt: new Date().toISOString(),
    });

    if (payload.eventName === "page_exit" || eventQueue.length >= MAX_BATCH_SIZE) {
      flushAnalyticsQueue(payload.eventName === "page_exit");
      return;
    }

    if (!flushTimer) {
      flushTimer = setTimeout(() => flushAnalyticsQueue(false), BATCH_FLUSH_DELAY_MS);
    }
  } catch {
    // Suppress telemetry failures to protect UX
  }
}

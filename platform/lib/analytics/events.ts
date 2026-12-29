import { privatePage } from "@/lib/analytics/consent";
import { randomUUID } from "node:crypto";
import { readData, mutateData } from "@/lib/db/atomic";
import { toWibDateStr } from "@/lib/db/antrianRepository";
import type { AnalyticsEvent, AnalyticsSession } from "./types";

const month = (iso: string) => "analytics_v2_" + toWibDateStr(iso).slice(0, 7);

export async function persistEvents(batch: AnalyticsEvent[]) {
  const inserted = new Set<string>();
  for (const key of new Set(batch.map(e => month(e.occurredAt)))) {
    const rows = batch.filter(e => month(e.occurredAt) === key);
    const saved = await mutateData<AnalyticsEvent[], string[]>(key, async () => [], events => {
      const seen = new Set(events.map(e => e.eventId));
      const fresh: string[] = [];
      for (const e of rows) {
        if (seen.has(e.eventId)) continue;
        seen.add(e.eventId);
        events.push(e);
        fresh.push(e.eventId);
      }
      return fresh;
    });
    saved.forEach(id => inserted.add(id));
  }
  return inserted;
}

export async function recordEvent(event: AnalyticsEvent) {
  await persistEvents([event]);
  return true;
}

export async function updateSessionHeartbeat(p: {
  sessionId:string; visitorId:string; pagePath:string; activeSecondsDelta:number;
  trafficSource?:string; deviceType?:string; referrer?:string; browser?:string;
}) {
  await recordEvent({eventName:"heartbeat", eventId:randomUUID(), occurredAt:new Date().toISOString(),
    sessionId:p.sessionId, visitorId:p.visitorId, pagePath:p.pagePath,
    metadata:{activeSeconds:p.activeSecondsDelta, device:p.deviceType, trafficSource:p.trafficSource}});
}

// Apply the same privacy boundary to legacy rows as to new traffic.
function publicPath(raw: string) {
  const path = raw.split(/[?#]/)[0];
  if (!/^\/(?!\/)/.test(path) || path.includes("\\")) return "";
  try {
    const normalized = new URL(path, "http://localhost:5174").pathname;
    if (privatePage(decodeURIComponent(normalized))) return "";
  } catch { return ""; }
  return path.replace(/\/+$/, "") || "/";
}

// Monthly append sets are authoritative. Prior JSON records stay untouched.
export async function loadEvents(startDate: string, endDate: string) {
  const keys = ["analytics_events"];
  const cursor = new Date(startDate.slice(0,7) + "-01T00:00:00Z");
  while (cursor.toISOString().slice(0,10) <= endDate) {
    keys.push(month(cursor.toISOString()));
    cursor.setUTCMonth(cursor.getUTCMonth()+1);
  }
  const lists = await Promise.all(keys.map(k => readData<AnalyticsEvent[]>(k, [])));
  const events = new Map<string, AnalyticsEvent>();
  for (const list of lists) for (const e of list) {
    if (!e?.eventId || !e.sessionId || !e.visitorId || !Number.isFinite(Date.parse(e.occurredAt))
      || typeof e.pagePath !== "string" || !e.pagePath.startsWith("/") || typeof e.eventName !== "string") continue;
    const pagePath = publicPath(e.pagePath);
    if (!pagePath) continue;
    const day = toWibDateStr(e.occurredAt);
    if (day >= startDate && day <= endDate) events.set(e.eventId, {...e, pagePath});
  }
  return [...events.values()].sort((a,b) => a.occurredAt.localeCompare(b.occurredAt));
}

// Older deployments rotated events and sessions independently. Preserve the
// available audience, without inventing page views, clicks or journey steps.
export async function loadLegacySessions() {
  const rows = await readData<AnalyticsSession[]>("analytics_sessions", []);
  return rows.filter(s => s?.sessionId && s.visitorId && Number.isFinite(Date.parse(s.startedAt))
    && !!publicPath(s.entryPage || "") && (!s.exitPage || !!publicPath(s.exitPage)));
}

export function audience(events: AnalyticsEvent[], legacy: AnalyticsSession[], start: string, end: string) {
  const sessions = groupSessions(events);
  const known = new Set(sessions.map(s => s.sessionId));
  let legacyOnly = 0;
  for (const session of legacy) {
    const day = toWibDateStr(session.startedAt);
    if (day < start || day > end || known.has(session.sessionId)) continue;
    known.add(session.sessionId);
    sessions.push(session);
    legacyOnly++;
  }
  return { sessions, legacyOnly };
}

export function groupSessions(events: AnalyticsEvent[]) {
  const sessions = new Map<string, AnalyticsSession>();
  for (const e of events) {
    let s = sessions.get(e.sessionId);
    if (!s) {
      s = {sessionId:e.sessionId, visitorId:e.visitorId, startedAt:e.occurredAt,
        lastHeartbeatAt:e.occurredAt, activeSeconds:0, durationSeconds:0, pageviewsCount:0,
        entryPage:e.pagePath, trafficSource:(e.metadata?.trafficSource || "direct") as AnalyticsSession["trafficSource"],
        deviceType:(e.metadata?.device || "desktop") as AnalyticsSession["deviceType"], isBounce:true};
      sessions.set(e.sessionId, s);
    }
    if (e.eventName === "page_view") {
      if (!s.pageviewsCount) s.entryPage = e.pagePath;
      s.pageviewsCount++;
      s.exitPage = e.pagePath;
      s.isBounce = s.pageviewsCount < 2;
    }
    s.lastHeartbeatAt = e.occurredAt;
    s.durationSeconds = (Date.parse(e.occurredAt) - Date.parse(s.startedAt))/1000;
    if (e.eventName === "heartbeat") s.activeSeconds += seconds(e);
  }
  return [...sessions.values()];
}

export function seconds(e: AnalyticsEvent) {
  return Math.min(120, Math.max(0, Number(e.metadata?.activeSeconds) || 0));
}
export function clickEvent(e: AnalyticsEvent) {
  return e.eventName === "click" || e.eventName.endsWith("_click");
}
export function devices(events:AnalyticsEvent[]) {
  const sessions = groupSessions(events);
  const pct = (device:string) => sessions.length ? Math.round(100*sessions.filter(s=>s.deviceType===device).length/sessions.length) : 0;
  return {mobile:pct("mobile"),tablet:pct("tablet"),desktop:pct("desktop")};
}

export function journeys(events:AnalyticsEvent[]) {
  const visits = new Map<string,{steps:string[];converted:boolean}>();
  for (const e of events) {
    const row = visits.get(e.sessionId) || {steps:[],converted:false};
    if (e.eventName==="page_view") row.steps.push(e.pagePath);
    if (["antrian_booking","whatsapp_click","photo_download"].includes(e.eventName)) row.converted=true;
    visits.set(e.sessionId,row);
  }
  const paths = new Map<string,{steps:string[];sessionCount:number;conversions:number}>();
  const entries = new Map<string,number>(), exits = new Map<string,number>();
  for (const {steps,converted} of visits.values()) {
    if (!steps.length) continue;
    const first=steps[0], last=steps[steps.length-1];
    entries.set(first,(entries.get(first)||0)+1);
    exits.set(last,(exits.get(last)||0)+1);
    const key=steps.join(" → ");
    const route=paths.get(key)||{steps,sessionCount:0,conversions:0};
    route.sessionCount++;
    if (converted) route.conversions++;
    paths.set(key,route);
  }
  return {
    commonJourneys:[...paths].sort((a,b)=>b[1].sessionCount-a[1].sessionCount).slice(0,10)
      .map(([pathName,r])=>({pathName,...r,conversionRate:Math.round(1000*r.conversions/r.sessionCount)/10})),
    topEntryPages:[...entries].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([path,views])=>({path,views})),
    topExitPages:[...exits].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([path,exits])=>({path,exits}))
  };
}
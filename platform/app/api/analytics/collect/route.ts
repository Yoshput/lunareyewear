/**
 * app/api/analytics/collect/route.ts
 *
 * High-performance first-party telemetry collector endpoint.
 * - Ingests pageviews, heartbeats, scroll milestones, clicks, and feature events.
 * - Idempotency guaranteed via eventId.
 * - Updates session heartbeat and active time.
 * - Isolated first-party storage for Lunar Eyewear.
 */

import { NextRequest, NextResponse } from "next/server";
import { privatePage } from "@/lib/analytics/consent";
import { persistEvents } from "@/lib/analytics/events";
import { AnalyticsEvent } from "@/lib/analytics/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ANALYTICS_WEBHOOK_URL = process.env.LUNAR_ANALYTICS_WEBHOOK_URL?.trim() || "";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders() });
}

export async function POST(req: NextRequest) {
  try {
    let payload: any = null;
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      payload = await req.json().catch(() => null);
    } else {
      const text = await req.text();
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!payload) {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
    }

    // Support single event or batch of events
    const events: any[] = Array.isArray(payload) ? payload : [payload];

    const records: AnalyticsEvent[] = [];
    const text = (value: unknown) => typeof value === "string" ? value.slice(0,120) : undefined;
    for (const raw of events.slice(0,50)) {
      const path = text(raw?.pagePath)?.split(/[?#]/)[0];
      if (raw?.consent !== "accepted" || !path?.startsWith("/") || privatePage(path)) continue;
      const eventId = text(raw.eventId), sessionId = text(raw.sessionId), visitorId = text(raw.visitorId);
      const eventName = text(raw.eventName);
      if (!eventId || !sessionId || !visitorId || !eventName) continue;
      const at = Date.parse(raw.occurredAt);
      const metadata:Record<string,unknown> = {};
      for (const key of ["device","trafficSource","frameId","frameName","branch","city","source"]) {
        if (text(raw.metadata?.[key])) metadata[key] = text(raw.metadata[key]);
      }
      if (eventName === "heartbeat") metadata.activeSeconds = Math.min(120,Math.max(0,Number(raw.metadata?.activeSeconds)||0));
      records.push({
        eventId, sessionId, visitorId, eventName, pagePath:path,
        elementId:text(raw.elementId), elementText:text(raw.elementText), sectionId:text(raw.sectionId),
        scrollDepth:Math.min(100,Math.max(0,Number(raw.scrollDepth)||0)),metadata,
        occurredAt:new Date(Math.abs(Date.now()-at)<86400000 ? at : Date.now()).toISOString()
      });
    }
    const saved = await persistEvents(records);
    for (const eventRecord of records) {
      const {eventName,sessionId,pagePath,eventId} = eventRecord;
      if (!saved.delete(eventId)) continue;
      // Optional first-party webhook dispatch only when explicitly configured
      if (
        ANALYTICS_WEBHOOK_URL &&
        (eventName === "booking_click" ||
          eventName === "tryon_start" ||
          eventName === "tryon_completed" ||
          eventName === "photobooth_completed")
      ) {
        try {
          fetch(ANALYTICS_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              eventType: eventName,
              sessionId,
              sourceUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://lunareyewear.com",
              pagePath,
              device: eventRecord.metadata?.device,
              timestamp: eventRecord.occurredAt,
            }),
            signal: AbortSignal.timeout(2000),
          }).catch(() => {});
        } catch {}
      }
    }

    return NextResponse.json({ ok: true, received: records.length }, { headers: corsHeaders() });
  } catch (err) {
    console.error("Analytics collect error:", err);
    return NextResponse.json({ ok: false, error: "Internal error" }, { status: 500, headers: corsHeaders() });
  }
}

/**
 * app/api/analytics/geo-ping/route.ts
 *
 * Lightweight, privacy-safe anonymous city-level visit counter (Indonesia-only).
 * - Requires NO GPS permission and NO cookie consent (stores zero PII / zero raw IP / zero visitorId).
 * - Ignores known bots/crawlers & datacenter/hosting IPs so stats reflect real visitors.
 * - Resolves exact city/district & province server-side (e.g. Sokaraja stays "Sokaraja").
 */

import { NextRequest, NextResponse } from "next/server";
import { privatePage } from "@/lib/analytics/consent";
import { isBotUserAgent, resolveGeoFromHeaders, recordGeoVisit } from "@/lib/analytics/geo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // 1. Skip known bots/crawlers/preview agents
    const ua = req.headers.get("user-agent") || "";
    if (isBotUserAgent(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    let entryPath = "/";
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = (await req.json().catch(() => null)) as { pagePath?: unknown } | null;
      if (typeof body?.pagePath === "string" && body.pagePath.startsWith("/")) {
        entryPath = body.pagePath.split(/[?#]/)[0];
      }
    }

    if (privatePage(entryPath)) {
      return NextResponse.json({ ok: true, skipped: "private" });
    }

    const geo = await resolveGeoFromHeaders(req.headers);
    const saved = await recordGeoVisit(geo, entryPath);

    return NextResponse.json({ ok: true, recorded: saved });
  } catch (err) {
    console.error("Geo ping error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

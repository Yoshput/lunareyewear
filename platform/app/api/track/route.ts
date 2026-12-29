/**
 * app/api/track/route.ts
 *
 * Telemetry endpoint for Lunar Eyewear Photobooth & Virtual Try-On.
 * - Saves session & booking data partitioned by month in Lunar isolated storage.
 */

import { NextRequest, NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import { getClientIp } from "@/lib/auth/clientIp";
import { checkRateLimit } from "@/lib/auth/rateLimit";
import {
  getCurrentYearMonth,
  writeJsonToR2,
  updateMonthlySummary,
  getMonthlySummary,
} from "@/lib/db/r2Analytics";
import {
  createAntrianBooking,
  updateAntrianSyncStatus,
  validateAntrianPayload,
  AntrianSource,
} from "@/lib/db/antrianRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ANALYTICS_WEBHOOK_URL = process.env.LUNAR_ANALYTICS_WEBHOOK_URL?.trim() || "";

function corsHeaders() {
  return {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month") || getCurrentYearMonth();
    const summary = await getMonthlySummary(month);
    return NextResponse.json({ ok: true, summary }, { headers: corsHeaders() });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error reading analytics";
    return NextResponse.json({ ok: false, error: msg }, { status: 500, headers: corsHeaders() });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`track:${ip}`, 90, 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        { ok: false, error: "Terlalu banyak permintaan." },
        {
          status: 429,
          headers: { ...corsHeaders(), "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json().catch(() => ({}));
    const {
      type = "tryon_session",
      sessionId = `ses-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      visitorId = "anon",
      frameId,
      frameName,
      faceShape,
      channel,
      branch,
      city,
      source,
      notes,
      customerName,
      customerPhone,
      bookingDate,
      bookingTime,
    } = body;

    const yearMonth = getCurrentYearMonth();
    const timestamp = new Date().toISOString();
    let createdBooking: Awaited<ReturnType<typeof createAntrianBooking>> | null = null;
    let r2Synced = false;

    // 1. Save specific event record into Admin CMS store & Cloudflare R2 per month
    if (type === "antrian_booking") {
      const validation = validateAntrianPayload({
        customerName,
        customerPhone,
        branch,
        city,
      });
      if (!validation.valid) {
        return NextResponse.json(
          { ok: false, error: validation.error },
          { status: 400, headers: corsHeaders() }
        );
      }

      const bookingId = `book-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      createdBooking = await createAntrianBooking({
        id: bookingId,
        branch,
        city,
        customerName,
        customerPhone,
        bookingDate,
        bookingTime,
        source: (source as AntrianSource) || "website",
        notes,
        sessionId: body.consent === true ? sessionId : undefined,
        visitorId: body.consent === true ? visitorId : undefined,
      });

      // createAntrianBooking resolves only after the atomic write succeeds.
      // Return the existing persisted ticket for retries, skipping duplicate notifications.
      if (!createdBooking.id || !createdBooking.queueCode) throw Error("Antrean tidak tersimpan.");
      if (createdBooking.id !== bookingId) {
        return NextResponse.json({
          ok: true, duplicate: true, bookingId: createdBooking.id,
          queueCode: createdBooking.queueCode, city: createdBooking.city,
        }, { headers: corsHeaders() });
      }

      const bookingRecord = {
        bookingId: createdBooking.id,
        queueCode: createdBooking.queueCode,
        sessionId: createdBooking.sessionId,
        visitorId: createdBooking.visitorId,
        branch: createdBooking.branch,
        city: createdBooking.city,
        customerName: createdBooking.customerName,
        customerPhone: createdBooking.customerPhone,
        bookingDate: createdBooking.bookingDate,
        bookingTime: createdBooking.bookingTime,
        source: createdBooking.source,
        timestamp,
        yearMonth,
      };

      // Save to antrian/YYYY-MM/ in Cloudflare R2
      r2Synced = await writeJsonToR2(`antrian/${yearMonth}/${bookingId}.json`, bookingRecord);

      // Update monthly summary in R2
      await updateMonthlySummary((prev) => {
        prev.antrianBookings = (prev.antrianBookings || 0) + 1;
        prev.branches = prev.branches || { tegal: 0, slawi: 0, lainnya: 0 };
        const c = (createdBooking!.city || "tegal").toLowerCase();
        if (c.includes("slawi")) {
          prev.branches.slawi = (prev.branches.slawi || 0) + 1;
        } else if (c.includes("tegal")) {
          prev.branches.tegal = (prev.branches.tegal || 0) + 1;
        } else {
          prev.branches.lainnya = (prev.branches.lainnya || 0) + 1;
        }
      }, yearMonth);
    } else if (type === "photo_share") {
      // Photo share/download event
      await updateMonthlySummary((prev) => {
        prev.photosShared = (prev.photosShared || 0) + 1;
      }, yearMonth);
    } else {
      // Try-on session or frame selection event
      const sessionRecord = {
        sessionId,
        visitorId,
        type,
        frameId: frameId || "default",
        frameName: frameName || "Model Standar",
        faceShape: faceShape || "normal",
        channel: channel || "direct",
        timestamp,
        yearMonth,
      };

      // Save to tryon/YYYY-MM/sessions/
      await writeJsonToR2(`tryon/${yearMonth}/sessions/${sessionId}.json`, sessionRecord);

      // Update monthly summary in R2
      await updateMonthlySummary((prev) => {
        if (type === "tryon_session") {
          prev.totalSessions = (prev.totalSessions || 0) + 1;
          if (channel) {
            prev.acquisitionChannels[channel] = (prev.acquisitionChannels[channel] || 0) + 1;
          }
        }
        if (frameName) {
          if (!prev.topFrames[frameName]) {
            prev.topFrames[frameName] = { tryOnCount: 1, frameName };
          } else {
            prev.topFrames[frameName].tryOnCount += 1;
          }
        }
      }, yearMonth);
    }

    // 2. Optional webhook dispatch (disabled unless explicitly configured via env)
    let imiSynced = false;
    if (ANALYTICS_WEBHOOK_URL && (type !== "antrian_booking" || body.consent === true)) try {
      const imiPayload = {
        eventType:
          type === "antrian_booking"
            ? "antrian_booking"
            : type === "photo_share"
            ? "photobooth_share"
            : "photobooth_tryon",
        branch: createdBooking?.branch || branch,
        city: createdBooking?.city,
        queueCode: createdBooking?.queueCode,
        sourceUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://lunareyewear.com",
        device: body.device,
        frameName,
        sessionId,
        timestamp,
      };

      const imiRes = await fetch(ANALYTICS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(imiPayload),
        signal: AbortSignal.timeout(2500),
      }).catch((err) => {
        console.warn("Webhook dispatch skipped:", err?.message || err);
        return null;
      });
      imiSynced = Boolean(imiRes && imiRes.ok);
    } catch (imiErr) {
      console.warn("Webhook sync skipped:", imiErr);
    }

    if (createdBooking) {
      await updateAntrianSyncStatus(createdBooking.id, {
        syncedToR2: r2Synced,
        syncedToImi: imiSynced,
      });
    }

    return NextResponse.json(
      {
        ok: true,
        timestamp,
        bookingId: createdBooking?.id,
        queueCode: createdBooking?.queueCode,
        city: createdBooking?.city,
      },
      { headers: corsHeaders() }
    );

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal telemetry error";
    console.error("Telemetry error:", err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500, headers: corsHeaders() });
  }
}

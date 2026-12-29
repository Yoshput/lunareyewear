import { loadEvents, journeys } from "@/lib/analytics/events";
import { remoteStore, persistentDir } from "@/lib/db/atomic";
import { getDateRangeFromFilter as dateRange } from "@/lib/analytics/store";
/**
 * app/api/admin/analytics/route.ts
 *
 * Secure server-side query API for Admin Website Analytics modules.
 * Strictly protected via authenticateAdminRequest.
 * Supports date filters, module dispatch, and CSV aggregated exports.
 */

import { NextRequest, NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getActiveVisitorsCount,
  getOverviewAnalytics,
  getAudienceReport,
  getPagesPerformance,
  getClickHeatmap,
  getScrollEngagement,
  getArTryOnMetrics,
  getPhotoboothMetrics,
  getBookingConversions,
  getCloudflareTelemetry,

} from "@/lib/analytics/store";
import { AnalyticsDateFilter } from "@/lib/analytics/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { getLocationsReport } from "@/lib/analytics/geo";
import { csvCell, pagesCsv } from "@/lib/analytics/csv";

export async function GET(req: NextRequest) {
  // 1. Enforce Server-Side Authentication
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(req.url);
    const analyticsModule = searchParams.get("module") || "overview";
    const filter = (searchParams.get("filter") || "7d") as AnalyticsDateFilter;
    const isExport = searchParams.get("export") === "csv";

    // Module Dispatch
    switch (analyticsModule) {
      case "active":
        return NextResponse.json({ ok: true, data: await getActiveVisitorsCount() });
      case "overview": {
        const data = await getOverviewAnalytics(filter);
        return NextResponse.json({ ok: true, data });
      }

      case "traffic": {
        const {overview, sessions: inRange} = await getAudienceReport(filter);
        const activeNow = overview.activeVisitorsNow;
        const total = inRange.length;
        const dev = { mobile: 0, desktop: 0, tablet: 0 };
        const srcMap: Record<string, number> = Object.create(null);
        for (const s of inRange) {
          const dt = (s.deviceType || "mobile").toLowerCase();
          if (dt === "desktop") dev.desktop += 1;
          else if (dt === "tablet") dev.tablet += 1;
          else dev.mobile += 1;
          const src = s.trafficSource || "direct";
          srcMap[src] = (srcMap[src] || 0) + 1;
        }
        return NextResponse.json({
          ok: true,
          data: {
            legacySessionsOnly: overview.legacySessionsOnly,
            activeVisitorsNow: activeNow,
            visitors: overview.visitorsToday,
            pageviews: overview.pageviewsToday,
            bounceRate: overview.bounceRatePct,
            avgActiveTimeMinutes: overview.avgActiveTimeMinutes,
            trafficHistory: overview.sevenDaysTraffic,
            deviceBreakdown: {
              mobile: total > 0 ? Math.round((dev.mobile / total) * 100) : 0,
              desktop: total > 0 ? Math.round((dev.desktop / total) * 100) : 0,
              tablet: total > 0 ? Math.round((dev.tablet / total) * 100) : 0,
            },
            trafficSources: Object.entries(srcMap)
              .sort((a, b) => b[1] - a[1])
              .map(([source, count]) => ({
                source,
                count,
                pct: total > 0 ? Math.round((count / total) * 100) : 0,
              })),
          },
        });
      }

      case "pages": {
        const pages = await getPagesPerformance(filter);

        if (isExport) {
          const csv = pagesCsv(pages);
          return new NextResponse(csv, {
            headers: {
              "Content-Type": "text/csv; charset=utf-8",
              "Content-Disposition": `attachment; filename="popular-pages-${filter}.csv"`,
            },
          });
        }

        return NextResponse.json({ ok: true, data: pages });
      }

      case "clicks": {
        const clicks = await getClickHeatmap(filter);

        if (isExport) {
          let csv = "Element ID,Teks Elemen,Halaman,Section,Total Clicks,Unique Clickers,Mobile,Desktop\n";
          clicks.forEach((c) => {
            csv += `"${csvCell(c.elementId)}","${csvCell(c.elementText || "")}","${csvCell(c.pagePath)}","${csvCell(c.sectionId || "")}",${c.clickCount},${c.uniqueClickers},${c.deviceBreakdown.mobile},${c.deviceBreakdown.desktop}\n`;
          });
          return new NextResponse(csv, {
            headers: {
              "Content-Type": "text/csv; charset=utf-8",
              "Content-Disposition": `attachment; filename="clicks-heatmap-${filter}.csv"`,
            },
          });
        }

        return NextResponse.json({ ok: true, data: clicks });
      }

      case "scroll": {
        const scrollData = await getScrollEngagement(filter);
        return NextResponse.json({ ok: true, data: scrollData });
      }

      case "journey": {
        const {startDate,endDate} = dateRange(filter);
        return NextResponse.json({ok:true,data:journeys(await loadEvents(startDate,endDate))});
      }

      case "artryon": {
        const metrics = await getArTryOnMetrics(filter);
        return NextResponse.json({ ok: true, data: metrics });
      }

      case "photobooth": {
        const metrics = await getPhotoboothMetrics(filter);
        return NextResponse.json({ ok: true, data: metrics });
      }

      case "conversions": {
        const metrics = await getBookingConversions(filter);
        return NextResponse.json({ ok: true, data: metrics });
      }

      case "locations": {
        const { startDate, endDate } = dateRange(filter);
        const report = await getLocationsReport(startDate, endDate);

        if (isExport) {
          let csv = "Kota/Kecamatan,Provinsi,Negara,Sesi GPS Akurat,Persentase (%),Status Cabang,Halaman Masuk Terbanyak\n";
          report.gpsCities.forEach((c) => {
            const status = c.isExistingBranch ? "Cabang Existing" : "Kandidat Luar Cabang";
            csv += `"${csvCell(c.city)}","${csvCell(c.region)}","${csvCell(c.country)}",${c.sessions},${c.pct},"${status}","${csvCell(c.topEntryPage)}"\n`;
          });
          return new NextResponse(csv, {
            headers: {
              "Content-Type": "text/csv; charset=utf-8",
              "Content-Disposition": `attachment; filename="lokasi-gps-pengunjung-${filter}.csv"`,
            },
          });
        }

        return NextResponse.json({ ok: true, data: report });
      }

      case "sources": {
        const cf = await getCloudflareTelemetry(filter);
        return NextResponse.json({
          ok: true,
          data: {
            cloudflare: cf,
            storage: remoteStore() ? "Cloudflare R2" : persistentDir ? "Direktori server terkonfigurasi" : "Direktori lokal data/store",
            imiIntegration: { status: "Belum diverifikasi" },
          },
        });
      }

      default:
        return NextResponse.json({ ok: false, error: "Modul tidak valid" }, { status: 400 });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error query analytics";
    console.error("Admin analytics error:", err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

import { getDateRangeFromFilter } from "./dateRange";
export { getDateRangeFromFilter } from "./dateRange";
import { loadEvents, loadLegacySessions, audience, groupSessions, seconds, clickEvent, devices } from "./events";
export { recordEvent, updateSessionHeartbeat } from "./events";
import { syncAntrianFromR2AndEvents, toWibDateStr } from "@/lib/db/antrianRepository";
import {
  AnalyticsEvent,
  AnalyticsSession,
  AnalyticsVisitor,
  DailyAggregateRecord,
  OverviewMetrics,
  PagePerformanceItem,
  ClickHeatmapItem,
  ScrollFunnelItem,
  SectionEngagementItem,
  ArTryOnMetrics,
  PhotoboothMetrics,
  BookingConversionMetrics,
  AnalyticsDateFilter,
} from "./types";

// Master list of all official public website routes for Zero-Visit detection
export const KNOWN_WEBSITE_ROUTES: Array<{ path: string; name: string; category: string }> = [
  { path: "/", name: "Beranda / Homepage", category: "Core" },
  { path: "/katalog", name: "Katalog Frame Kacamata", category: "Katalog" },
  { path: "/softlens", name: "Katalog Softlens & Aksesoris", category: "Katalog" },
  { path: "/try-on", name: "AR Try-On 3D Virtual Mirror", category: "AR" },
  { path: "/photobooth", name: "Virtual Photobooth Kiosk", category: "Photobooth" },
  { path: "/promo", name: "Promo & Campaign", category: "Promosi" },
  { path: "/blog", name: "Blog & Artikel Edukasi Mata", category: "Blog" },
  { path: "/cabang", name: "Informasi Toko Lunar Tegal", category: "Layanan" },
  { path: "/home-service", name: "Layanan Home Service Periksa Mata", category: "Layanan" },
  { path: "/marketplace", name: "Lunar Eyewear Marketplace", category: "Toko" },
  { path: "/quiz", name: "Kuis Rekomendasi Bentuk Wajah", category: "Edukasi" },
  { path: "/testimoni", name: "Testimoni Pelanggan", category: "Layanan" },
  { path: "/kebijakan-privasi", name: "Kebijakan Privasi", category: "Legal" },
  { path: "/syarat-ketentuan", name: "Syarat & Ketentuan", category: "Legal" },
  { path: "/start", name: "Mulai", category: "Photobooth" },
  { path: "/sponsor", name: "Sponsor", category: "Layanan" },
];

export async function getActiveVisitorsCount() {
  const since = new Date(Date.now() - 300000).toISOString();
  const events = await loadEvents(toWibDateStr(since), toWibDateStr(new Date()));
  return new Set(events.filter(e => e.occurredAt >= since).map(e => e.visitorId)).size;
}

const shiftDay = (date:string, offset:number) =>
  new Date(Date.parse(date)+86400000*offset).toISOString().slice(0,10);

export async function getOverviewAnalytics(filter: AnalyticsDateFilter): Promise<OverviewMetrics> {
  return (await getAudienceReport(filter)).overview;
}

export async function getAudienceReport(filter: AnalyticsDateFilter) {
  const { startDate, endDate } = getDateRangeFromFilter(filter);

  const previousEnd = shiftDay(startDate, -1);
  const previousStart = shiftDay(previousEnd, (Date.parse(startDate)-Date.parse(endDate))/86400000);
  const first = [previousStart,shiftDay(endDate,-6)].sort()[0];
  const [allEvents, legacy] = await Promise.all([loadEvents(first,endDate), loadLegacySessions()]);
  const since = new Date(Date.now() - 300000).toISOString();
  const activeNow = endDate === toWibDateStr(new Date())
    ? new Set(allEvents.filter(e => e.occurredAt >= since).map(e => e.visitorId)).size
    : await getActiveVisitorsCount();
  const rangeEvents = allEvents.filter(e=>toWibDateStr(e.occurredAt)>=startDate);
  const previous = allEvents.filter(e=>toWibDateStr(e.occurredAt)>=previousStart && toWibDateStr(e.occurredAt)<=previousEnd);
  const {sessions: rangeSessions, legacyOnly} = audience(rangeEvents, legacy, startDate, endDate);
  const comparison = audience(previous, legacy, previousStart, previousEnd);
  const change = (now:number, before:number) => before ? Math.round(1000*(now-before)/before)/10 : 0;

  const uniqueVisitorsSet = new Set(rangeSessions.map((s) => s.visitorId));
  const visitorsCount = uniqueVisitorsSet.size;

  const pageviewsEvents = rangeEvents.filter((e) => e.eventName === "page_view");
  const clicksEvents = rangeEvents.filter((e) => clickEvent(e));

  // Active time average
  const totalActiveSecs = rangeSessions.reduce((acc, s) => acc + (s.activeSeconds || 0), 0);
  const avgActiveTimeMins =
    rangeSessions.length > 0
      ? Number((totalActiveSecs / rangeSessions.length / 60).toFixed(1))
      : 0;

  // Bounce rate
  const bounces = rangeSessions.filter((s) => s.isBounce).length;
  const bounceRate =
    rangeSessions.length > 0 ? Number(((bounces / rangeSessions.length) * 100).toFixed(1)) : 0;

  // 7-day traffic chart
  const sevenDays: Array<{ date: string; visitors: number; pageviews: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = shiftDay(endDate,-i);
    const daySessions = allEvents.filter(e=>toWibDateStr(e.occurredAt)===dateStr);
    const dayViews = daySessions.filter(e=>e.eventName==="page_view");
    const daily = audience(daySessions, legacy, dateStr, dateStr);
    const dayUniqueVisitors = new Set(daily.sessions.map(s => s.visitorId)).size;
    sevenDays.push({
      date: dateStr,
      visitors: dayUniqueVisitors,
      pageviews: dayViews.length,
    });
  }

  // Top 3 pages
  const pageCounts: Record<string, number> = Object.create(null);
  pageviewsEvents.forEach((pv) => {
    pageCounts[pv.pagePath] = (pageCounts[pv.pagePath] || 0) + 1;
  });

  const sortedPages = Object.entries(pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([p, count]) => {
      const known = KNOWN_WEBSITE_ROUTES.find((r) => r.path === p);
      return {
        path: p,
        name: known ? known.name : p,
        views: count,
      };
    });

  // Feature usage summaries
  const featureSessions = (names: string[]) => new Set(
    rangeEvents.filter(e => names.includes(e.eventName)).map(e => e.sessionId)
  ).size;
  const arSessionsCount = featureSessions(["tryon_start","tryon_session"]);
  const photoboothSessionsCount = featureSessions(["photobooth_start"]);

  const bookingInteractionsCount = rangeEvents.filter(
    (e) => e.eventName === "booking_click" || e.eventName === "antrian_booking" || e.eventName === "whatsapp_click"
  ).length;

  const observed = new Set(rangeEvents.map(e=>toWibDateStr(e.occurredAt)));
  const daysWithoutEvents: string[] = [];
  for(let day=startDate;day<=endDate;day=shiftDay(day,1)){
    if(!observed.has(day)) daysWithoutEvents.push(day);
  }
  const overview: OverviewMetrics = {
    daysWithoutEvents,
    legacySessionsOnly: legacyOnly,
    activeVisitorsNow: activeNow,
    visitorsToday: visitorsCount,
    pageviewsToday: pageviewsEvents.length,
    clicksToday: clicksEvents.length,
    visitorsChangePct: change(visitorsCount,new Set(comparison.sessions.map(e=>e.visitorId)).size),
    pageviewsChangePct: change(pageviewsEvents.length,previous.filter(e=>e.eventName==="page_view").length),
    avgActiveTimeMinutes: avgActiveTimeMins,
    bounceRatePct: bounceRate,
    sevenDaysTraffic: sevenDays,
    topPagesSummary: sortedPages,
    arSessionsSummary: arSessionsCount,
    photoboothSessionsSummary: photoboothSessionsCount,
    bookingInteractionsSummary: bookingInteractionsCount,
  };
  return {overview, sessions: rangeSessions};
}

/**
 * Retrieve Popular Pages & Zero Visit Performance Data
 */
export async function getPagesPerformance(
  filter: AnalyticsDateFilter
): Promise<PagePerformanceItem[]> {
  const { startDate, endDate } = getDateRangeFromFilter(filter);
  const allEvents = await loadEvents(startDate,endDate);
  const allSessions = groupSessions(allEvents);

  const rangeEvents = allEvents.filter((e) => {
    const d = toWibDateStr(e.occurredAt);
    return d >= startDate && d <= endDate;
  });

  const rangeSessions = allSessions.filter((s) => {
    const d = toWibDateStr(s.startedAt);
    return d >= startDate && d <= endDate;
  });

  // Aggregate stats per page path
  const pageStatsMap = new Map<
    string,
    {
      views: number;
      uniqueVisitors: Set<string>;
      sessions: Set<string>;
      activeSecsTotal: number;
      scrollDepthsTotal: number;
      scrollDepthsCount: number;
      exits: number;
      conversions: number;
    }
  >();

  // Initialize with known routes so Zero Visit pages are guaranteed to be evaluated
  KNOWN_WEBSITE_ROUTES.forEach((r) => {
    pageStatsMap.set(r.path, {
      views: 0,
      uniqueVisitors: new Set(),
      sessions: new Set(),
      activeSecsTotal: 0,
      scrollDepthsTotal: 0,
      scrollDepthsCount: 0,
      exits: 0,
      conversions: 0,
    });
  });

  const depths = scrollDepths(rangeEvents);
  // Populate from actual events
  rangeEvents.forEach((e) => {
    let stat = pageStatsMap.get(e.pagePath);
    if (!stat) {
      stat = {
        views: 0,
        uniqueVisitors: new Set(),
        sessions: new Set(),
        activeSecsTotal: 0,
        scrollDepthsTotal: 0,
        scrollDepthsCount: 0,
        exits: 0,
        conversions: 0,
      };
      pageStatsMap.set(e.pagePath, stat);
    }

    if (e.eventName === "page_view") {
      stat.views += 1;
      stat.uniqueVisitors.add(e.visitorId);
      stat.sessions.add(e.sessionId);
    } else if (e.eventName === "heartbeat") {
      stat.activeSecsTotal += seconds(e);
    } else if (
      e.eventName === "booking_click" ||
      e.eventName === "whatsapp_click" ||
      e.eventName === "antrian_booking"
    ) {
      stat.conversions += 1;
    }
  });

  // Calculate exits from sessions
  rangeSessions.forEach((s) => {
    if (s.exitPage) {
      const stat = pageStatsMap.get(s.exitPage);
      if (stat) stat.exits += 1;
    }
  });

  const items: PagePerformanceItem[] = [];

  for (const [key, depth] of depths) {
    const [path] = JSON.parse(key);
    const stat = pageStatsMap.get(path);
    if (stat) {
      stat.scrollDepthsTotal += depth;
      stat.scrollDepthsCount++;
    }
  }
  pageStatsMap.forEach((stat, path) => {
    const known = KNOWN_WEBSITE_ROUTES.find((k) => k.path === path);
    const name = known ? known.name : path;
    const category = known ? known.category : "Dinamis";

    const uniqueCount = stat.uniqueVisitors.size;
    const sessionCount = stat.sessions.size;
    const avgScroll =
      stat.scrollDepthsCount > 0 ? Math.round(stat.scrollDepthsTotal / stat.scrollDepthsCount)
        : 0;

    const exitRate =
      stat.views > 0 ? Number(((stat.exits / stat.views) * 100).toFixed(1)) : 0;

    // Status Determination
    let status: PagePerformanceItem["status"] = "NORMAL";
    let statusReason = "Performa trafik normal";
    let recommendation = "Pertahankan kualitas konten dan kecepatan load.";

    if (stat.views === 0) {
      // Check if tracking is active
      status = "ZERO_VISIT";
      statusReason = "Belum ada kunjungan terukur pada periode ini";
      recommendation = "Tambahkan tautan internal dari Beranda, Navigasi, atau jalankan promosi.";
    } else if (stat.views < 5) {
      status = "LOW_TRAFFIC";
      statusReason = `Kunjungan sangat rendah (${stat.views} views)`;
      recommendation = "Optimasi SEO halaman dan pasang CTA di media sosial / banner promosi.";
    } else if (exitRate > 80 && stat.views > 10 && path !== "/download") {
      statusReason = `Exit rate tinggi (${exitRate}%)`;
      recommendation = "Tingkatkan daya tarik konten dan tambahkan CTA jelas agar pengunjung tidak langsung keluar.";
    }

    if (path === "/marketplace" || path.startsWith("/marketplace/")) {
      status = "NORMAL";
      statusReason = "Marketplace belum diluncurkan";
      recommendation = "Gunakan data ini untuk evaluasi internal selama prapeluncuran.";
    }
    items.push({
      path,
      name,
      category,
      views: stat.views,
      uniqueVisitors: uniqueCount,
      sessions: sessionCount,
      avgActiveTimeSeconds: sessionCount > 0 ? Math.round(stat.activeSecsTotal / sessionCount) : 0,
      avgScrollDepth: avgScroll,
      exits: stat.exits,
      exitRate,
      conversions: stat.conversions,
      status,
      statusReason,
      recommendation,
    });
  });

  // Sort: Views descending
  return items.sort((a, b) => b.views - a.views);
}

/**
 * Retrieve Click Tracking and Heatmap Stats
 */
export async function getClickHeatmap(
  filter: AnalyticsDateFilter
): Promise<ClickHeatmapItem[]> {
  const { startDate, endDate } = getDateRangeFromFilter(filter);
  const allEvents = await loadEvents(startDate,endDate);

  const clickEvents = allEvents.filter((e) => {
    const d = toWibDateStr(e.occurredAt);
    return clickEvent(e) && d >= startDate && d <= endDate;
  });

  const elemMap = new Map<
    string,
    {
      elementId: string;
      elementText: string;
      pagePath: string;
      sectionId: string;
      clicks: number;
      uniqueClickers: Set<string>;
      devices: { mobile: number; tablet: number; desktop: number };
    }
  >();

  clickEvents.forEach((ev) => {
    const id = JSON.stringify([ev.pagePath,ev.elementId,ev.sectionId]);
    let entry = elemMap.get(id);
    if (!entry) {
      entry = {
        elementId: ev.elementId || "unknown-element",
        elementText: ev.elementText || ev.elementId || "",
        pagePath: ev.pagePath,
        sectionId: ev.sectionId || "body",
        clicks: 0,
        uniqueClickers: new Set(),
        devices: { mobile: 0, tablet: 0, desktop: 0 },
      };
      elemMap.set(id, entry);
    }
    entry.clicks += 1;
    entry.uniqueClickers.add(ev.visitorId);

    const dev = ((ev.metadata?.device as string) || "desktop").toLowerCase();
    if (dev.includes("mobile")) entry.devices.mobile += 1;
    else if (dev.includes("tablet")) entry.devices.tablet += 1;
    else entry.devices.desktop += 1;
  });

  const visitors = new Map<string, Set<string>>();
  for (const event of allEvents) {
    if (event.eventName !== "page_view") continue;
    const ids = visitors.get(event.pagePath) ?? new Set<string>();
    ids.add(event.visitorId);
    visitors.set(event.pagePath, ids);
  }
  const results: ClickHeatmapItem[] = [];
  elemMap.forEach((entry) => {
    const audience = visitors.get(entry.pagePath);
    const clickers = [...entry.uniqueClickers].filter(id => audience?.has(id));
    results.push({
      elementId: entry.elementId,
      elementText: entry.elementText,
      pagePath: entry.pagePath,
      sectionId: entry.sectionId,
      clickCount: entry.clicks,
      uniqueClickers: entry.uniqueClickers.size,
      deviceBreakdown: entry.devices,
      clickThroughRate: audience?.size ? Math.round(1000 * clickers.length / audience.size) / 10 : 0,
    });
  });

  return results.sort((a, b) => b.clickCount - a.clickCount);
}

// One maximum per observed session and page, even when a legacy page_view
// rotated out or the session crossed midnight.
function scrollDepths(events: AnalyticsEvent[]) {
  const depths = new Map<string,number>();
  for (const e of events) {
    if (e.eventName !== "page_view" && e.eventName !== "scroll_milestone") continue;
    const key = JSON.stringify([e.pagePath,e.sessionId]);
    const depth = e.eventName === "scroll_milestone" ? Number(e.scrollDepth) : 0;
    depths.set(key, Math.max(depths.get(key) || 0, Number.isFinite(depth) ? Math.min(depth,100) : 0));
  }
  return depths;
}

/**
 * Retrieve Scroll Depth Funnel and Section Engagement
 */
export async function getScrollEngagement(filter: AnalyticsDateFilter): Promise<{
  measuredPages: number;
  scrollFunnel: ScrollFunnelItem[];
  avgScrollDepthPct: number;
  sectionEngagement: SectionEngagementItem[];
}> {
  const { startDate, endDate } = getDateRangeFromFilter(filter);
  const allEvents = await loadEvents(startDate,endDate);

  const rangeEvents = allEvents.filter((e) => {
    const d = toWibDateStr(e.occurredAt);
    return d >= startDate && d <= endDate;
  });


  const depths = scrollDepths(rangeEvents);
  const pageviews = depths.size || 1;
  const scrollFunnel = ([25,50,75,90,100] as const).map(milestone=>{
    const reachCount = [...depths.values()].filter(d=>d>=milestone).length;
    return {milestone,reachCount,reachPercentage:Math.round(100*reachCount/pageviews)};
  });

  // Section engagement
  const sectionEvents = rangeEvents.filter((e) => e.eventName === "section_view");
  const sectionMap = new Map<string, { count: number; page: string }>();

  sectionEvents.forEach((se) => {
    const sec = JSON.stringify([se.pagePath,se.sectionId || "section"]);
    const cur = sectionMap.get(sec) || { count: 0, page: se.pagePath };
    cur.count += 1;
    sectionMap.set(sec, cur);
  });

  const sectionEngagement: SectionEngagementItem[] = [];
  sectionMap.forEach((val, key) => {
    const id = JSON.parse(key)[1];
    sectionEngagement.push({
      sectionId: id,
      sectionName: id.replace(/[-_]/g, " ").toUpperCase(),
      pagePath: val.page,
      views: val.count,
      avgViewDurationSeconds: 0,
      engagementScore: Math.min(100, Math.round((val.count / pageviews) * 100)),
    });
  });

  return {
    measuredPages: depths.size,
    scrollFunnel,
    avgScrollDepthPct: Math.round([...depths.values()].reduce((a,b)=>a+b,0)/pageviews),
    sectionEngagement: sectionEngagement.sort((a, b) => b.views - a.views),
  };
}

// Count a session once per step, even after retakes or repeated frame selections.
function featureFunnel(events: AnalyticsEvent[], starts: AnalyticsEvent[], steps: string[][]) {
  const cohort = new Set(starts.map(e => e.sessionId));
  const count = (names: string[]) => new Set(events
    .filter(e => cohort.has(e.sessionId) && names.includes(e.eventName))
    .map(e => e.sessionId)).size;
  const rate = (n: number) => cohort.size ? Math.round(1000 * n / cohort.size) / 10 : 0;
  return { counts: [cohort.size, ...steps.map(count)], count, rate };
}

/**
 * Retrieve AR Try-On Analytics
 */
export async function getArTryOnMetrics(filter: AnalyticsDateFilter): Promise<ArTryOnMetrics> {
  const { startDate, endDate } = getDateRangeFromFilter(filter);
  const allEvents = await loadEvents(startDate,endDate);

  const rangeEvents = allEvents.filter((e) => {
    const d = toWibDateStr(e.occurredAt);
    return d >= startDate && d <= endDate;
  });

  const pv = rangeEvents.filter((e) => e.eventName === "page_view" && e.pagePath === "/try-on").length;
  const starts = rangeEvents.filter(e=>e.eventName==="tryon_start" || e.eventName==="tryon_session");
  const started = starts.length;
  const funnel = featureFunnel(rangeEvents.filter(e => e.pagePath === "/try-on"), starts, [
    ["tryon_camera_granted"], ["tryon_camera_ready"], ["tryon_frame_selected"],
    ["tryon_completed"], ["whatsapp_click", "tryon_inquiry"],
  ]);
  const granted = rangeEvents.filter((e) => e.eventName === "tryon_camera_granted").length;
  const denied = rangeEvents.filter((e) => e.eventName === "tryon_camera_denied").length;
  const ready = rangeEvents.filter((e) => e.eventName === "tryon_camera_ready").length;
  const selected = rangeEvents.filter((e) => e.eventName === "tryon_frame_selected").length;
  const completed = rangeEvents.filter((e) => e.eventName === "tryon_completed").length;
  const failed = rangeEvents.filter((e) => e.eventName === "tryon_failed").length;
  const inquiries = rangeEvents.filter((e) => e.eventName === "whatsapp_click" && e.pagePath === "/try-on").length;

  const frameCounts: Record<string, { name: string; count: number }> = Object.create(null);
  rangeEvents
    .filter((e) => e.eventName === "tryon_frame_selected")
    .forEach((e) => {
      const fId = e.metadata?.frameId as string;
      if (!fId) return;
      const fName = (e.metadata?.frameName as string) || fId;
      if (!frameCounts[fId]) {
        frameCounts[fId] = { name: fName, count: 0 };
      }
      frameCounts[fId].count += 1;
    });

  const topFrames = Object.entries(frameCounts)
    .map(([fId, data]) => ({ frameId: fId, frameName: data.name, count: data.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const completionRate = funnel.rate(funnel.count(["tryon_completed"]));
  const failureRate = funnel.rate(funnel.count(["tryon_failed"]));

  return {
    funnelCounts: funnel.counts,
    totalSessions: started,
    uniqueSessions: new Set(starts.map(e=>e.sessionId)).size,
    pageViews: pv,
    cameraGranted: granted,
    cameraDenied: denied,
    cameraReady: ready,
    frameSelectedCount: selected,
    completedCount: completed,
    failedCount: failed,
    productInquiries: inquiries,
    completionRate,
    failureRate,
    topSelectedFrames: topFrames,
    deviceBreakdown: devices(starts),
    dailyTrend: [...new Set(rangeEvents.map(e=>toWibDateStr(e.occurredAt)))].map(date=>({date, sessions:starts.filter(e=>toWibDateStr(e.occurredAt)===date).length, completed:rangeEvents.filter(e=>toWibDateStr(e.occurredAt)===date && e.eventName==="tryon_completed").length})),
  };
}

/**
 * Retrieve Photobooth Analytics
 */
export async function getPhotoboothMetrics(filter: AnalyticsDateFilter): Promise<PhotoboothMetrics> {
  const { startDate, endDate } = getDateRangeFromFilter(filter);
  const allEvents = await loadEvents(startDate,endDate);

  const rangeEvents = allEvents.filter((e) => {
    const d = toWibDateStr(e.occurredAt);
    return d >= startDate && d <= endDate;
  });

  const pv = rangeEvents.filter((e) => e.eventName === "page_view" && e.pagePath === "/photobooth").length;
  const starts = rangeEvents.filter(e=>e.eventName==="photobooth_start");
  const started = starts.length;
  const ready = rangeEvents.filter((e) => e.eventName === "photobooth_camera_ready").length;
  const funnel = featureFunnel(rangeEvents.filter(e => e.pagePath === "/photobooth"), starts, [
    ["photobooth_camera_ready"], ["photo_capture"], ["photo_composite_ready"],
    ["photo_upload_completed"], ["photo_qr_generated"], ["photo_download"],
  ]);
  const captured = rangeEvents.filter((e) => e.eventName === "photo_capture").length;
  const composite = rangeEvents.filter((e) => e.eventName === "photo_composite_ready").length;
  const uploaded = rangeEvents.filter((e) => e.eventName === "photo_upload_completed").length;
  const qr = rangeEvents.filter((e) => e.eventName === "photo_qr_generated").length;
  const downloads = rangeEvents.filter((e) => e.eventName === "photo_download").length;
  const prints = rangeEvents.filter((e) => e.eventName === "photo_print_clicked").length;
  const completed = rangeEvents.filter((e) => e.eventName === "photobooth_completed").length;
  const failed = rangeEvents.filter((e) => e.eventName === "photobooth_failed").length;

  return {
    funnelCounts: funnel.counts,
    totalSessions: started,
    uniqueSessions: new Set(starts.map(e=>e.sessionId)).size,
    pageViews: pv,
    cameraReady: ready,
    capturedCount: captured,
    compositesCompleted: composite,
    uploadsCompleted: uploaded,
    qrGenerated: qr,
    downloadsCompleted: downloads,
    printsClicked: prints,
    sessionsCompleted: completed,
    sessionsFailed: failed,
    completionRate: funnel.rate(funnel.count(["photobooth_completed"])),
    deviceBreakdown: devices(starts),
    usageTrend: [...new Set(rangeEvents.map(e=>toWibDateStr(e.occurredAt)))].map(date=>({date, sessions:starts.filter(e=>toWibDateStr(e.occurredAt)===date).length, downloads:rangeEvents.filter(e=>toWibDateStr(e.occurredAt)===date && e.eventName==="photo_download").length})),
  };
}

/**
 * Retrieve Booking & Conversion Analytics
 */
export async function getBookingConversions(filter: AnalyticsDateFilter): Promise<BookingConversionMetrics> {
  const { startDate, endDate } = getDateRangeFromFilter(filter);
  const allEvents = await loadEvents(startDate,endDate);
  const allAntrian = await syncAntrianFromR2AndEvents();

  const rangeEvents = allEvents.filter((e) => {
    const d = toWibDateStr(e.occurredAt);
    return d >= startDate && d <= endDate;
  });

  const rangeAntrian = allAntrian.filter((b) => {
    const d = toWibDateStr(b.createdAt);
    return d >= startDate && d <= endDate;
  });

  const formOpens = rangeEvents.filter((e) => e.eventName === "booking_form_opened").length;
  const submissions = rangeAntrian.length;
  const wa = rangeEvents.filter((e) => e.eventName === "whatsapp_click").length;
  const catalogInquiries = rangeEvents.filter(e => e.eventName === "catalog_inquiry" ||
    (e.eventName === "whatsapp_click" && /^\/katalog(?:\/|$)/.test(e.pagePath))).length;
  const tryOnSessions = new Set(rangeEvents.filter(e=>e.eventName==="tryon_start").map(e=>e.sessionId));
  const inquiries = new Set(rangeEvents.filter(e=>tryOnSessions.has(e.sessionId) && e.pagePath==="/try-on" && e.eventName==="whatsapp_click").map(e=>e.sessionId));

  // Real branch breakdown from unified antrian_bookings
  const branchCounts = { purwokerto: 0, cilacap: 0, purbalingga: 0, wonosobo: 0 };
  for (const b of rangeAntrian) {
    const key = (b.branch || b.city || "").toLowerCase();
    if (key.includes("cilacap") || key.includes("clp")) branchCounts.cilacap += 1;
    else if (key.includes("purbalingga") || key.includes("pbg")) branchCounts.purbalingga += 1;
    else if (key.includes("wonosobo") || key.includes("wns")) branchCounts.wonosobo += 1;
    else if (key.includes("purwokerto") || key.includes("pwt")) branchCounts.purwokerto += 1;
  }

  const totalBranch =
    branchCounts.purwokerto +
    branchCounts.cilacap +
    branchCounts.purbalingga +
    branchCounts.wonosobo;

  const toPct = (count: number) =>
    totalBranch > 0 ? Math.round((count / totalBranch) * 100) : 0;


  const opened = new Set(rangeEvents.filter(e=>e.eventName==="booking_form_opened" || e.eventName==="whatsapp_click").map(e=>e.sessionId));
  const submitted = new Set(rangeEvents.filter(e=>opened.has(e.sessionId) && ["antrian_booking","whatsapp_click"].includes(e.eventName)).map(e=>e.sessionId));

  return {
    totalInteractions: formOpens + submissions + wa + rangeEvents.filter(e => e.eventName === "catalog_inquiry").length,
    bookingFormOpens: formOpens,
    bookingSubmissions: submissions,
    whatsappConsultations: wa,
    catalogInquiries: catalogInquiries,
    tryOnToInquiryRate:
      tryOnSessions.size > 0 ? Number(((inquiries.size / tryOnSessions.size) * 100).toFixed(1)) : 0,
    funnelSteps: [
      { name: "Sesi terukur", count: groupSessions(rangeEvents).length, dropRate: 0 },
      { name: "Buka form atau WhatsApp", count: opened.size, dropRate: rangeEvents.length ? Math.round(100*(1-opened.size/groupSessions(rangeEvents).length)) : 0 },
      { name: "Kirim form atau klik WhatsApp", count: submitted.size, dropRate: opened.size ? Math.round(100*(1-submitted.size/opened.size)) : 0 },
    ],
    branchBreakdown: {
      purwokerto: toPct(branchCounts.purwokerto),
      cilacap: toPct(branchCounts.cilacap),
      purbalingga: toPct(branchCounts.purbalingga),
      wonosobo: toPct(branchCounts.wonosobo),
    },
  };
}

export {getCloudflareTelemetry} from "./cloudflare";

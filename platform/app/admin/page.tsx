import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth/session";
import {
  Glasses,
  Eye,
  Image as ImageIcon,
  PlusCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Laptop,
  Smartphone,
  Tablet,
  Megaphone,
  CalendarCheck,
  FileSpreadsheet,
  BarChart3,
  Globe,
  MapPin,
} from "lucide-react";
import {
  getFrames,
  getSoftlens,
  getMediaFiles,
  getAuditLogs,
  getPromos,
} from "@/lib/db/repository";
import { queryAntrianBookings } from "@/lib/db/antrianRepository";
import { readSponsorships } from "@/lib/db/sponsorships";
import { isPromoActive } from "@/lib/promo";
import { getOverviewAnalytics } from "@/lib/analytics/store";

export const dynamic = "force-dynamic";

export default async function AdminDashboardOverview() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (session.user.role === "marketplace_cs") {
    redirect("/admin/marketplace");
  }

  const [frames, softlens, mediaFiles, auditLogs, promos, antrianData, sponsorships, overviewAnalytics] =
    await Promise.all([
      getFrames().catch(() => []),
      getSoftlens().catch(() => []),
      getMediaFiles().catch(() => []),
      getAuditLogs({ limit: 8 }).catch(() => []),
      getPromos().catch(() => []),
      queryAntrianBookings({ filter: "30d" }).catch(() => ({
        bookings: [],
        totalInRange: 0,
        cityCounts: { Tegal: 0, Slawi: 0 },
        statusCounts: { Menunggu: 0, Dikonfirmasi: 0, Selesai: 0, Batal: 0 },
      })),
      readSponsorships().catch(() => []),
      getOverviewAnalytics("today").catch(() => null),
    ]);

  const pendingSponsors = sponsorships.filter((s) => s.status === "Menunggu Review").length;

  const totalFrames = frames.length;
  const publishedFrames = frames.filter((f) => f.isPublished).length;
  const totalSoftlens = softlens.length;
  const publishedSoftlens = softlens.filter((s) => s.isPublished).length;
  const totalMedia = mediaFiles.length;

  const now = new Date();
  const totalPromos = promos.length;
  const activePromos = promos.filter((p) => isPromoActive(p, now)).length;

  const waitingAntrian = antrianData.statusCounts.Menunggu || 0;
  const recentAntrian = antrianData.bookings.slice(0, 5);

  const recentContent = [
    ...frames.map((f) => ({
      id: f.id,
      title: f.name,
      module: "Katalog Frame",
      moduleHref: "/admin/katalog-frame",
      updatedAt: f.updatedAt,
      status: f.isPublished ? "Terbit" : "Draft",
    })),
    ...softlens.map((s) => ({
      id: s.id,
      title: s.name,
      module: "Katalog Softlens",
      moduleHref: "/admin/softlens",
      updatedAt: s.updatedAt,
      status: s.isPublished ? "Terbit" : "Draft",
    })),
    ...promos.map((p) => ({
      id: p.id,
      title: p.title,
      module: "Promo",
      moduleHref: "/admin/promosi",
      updatedAt: p.updatedAt,
      status: isPromoActive(p, now) ? "Aktif" : p.status === "draft" ? "Draft" : "Berakhir",
    })),
  ]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col h-full min-h-0 space-y-5 pt-5">
      {/* Lunar Deep Navy Hero Banner */}
      <div
        data-tour="dashboard-overview"
        className="flex-shrink-0 rounded-3xl bg-[#0b1b35] text-white p-5 sm:p-7 shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold text-[#9cb5df] mb-2.5">
              <span className="h-2 w-2 rounded-full bg-[#1769ff]" />
              <span>Lunar Eyewear Tegal · Sejak Februari 2025</span>
            </div>
            <h2 className="font-inter text-xl sm:text-2xl font-bold tracking-tight text-white">
              Pusat Operasional &amp; CMS Lunar
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#9cb5df] max-w-2xl">
              Pantau antrian cek mata dari website secara real-time, kelola katalog frame dan softlens, serta perbarui konten landing page Tegal.
            </p>
          </div>

          <div
            data-tour="dashboard-quick-actions"
            className="flex flex-wrap items-center gap-2.5"
          >
            <Link
              href="/admin/antrian"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1769ff] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1052d4] transition-colors"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Antrian Cek Mata ({waitingAntrian})</span>
            </Link>
            <Link
              href="/admin/sponsor"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#60a5fa]" />
              <span>Proposal Sponsor ({pendingSponsors})</span>
            </Link>
            <Link
              href="/admin/katalog-frame"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <PlusCircle className="h-4 w-4 text-[#60a5fa]" />
              <span>Tambah Frame</span>
            </Link>
            <Link
              href="/admin/softlens"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <PlusCircle className="h-4 w-4 text-[#60a5fa]" />
              <span>Tambah Softlens</span>
            </Link>
            <Link
              href="/admin/konten-website"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <Globe className="h-4 w-4 text-[#60a5fa]" />
              <span>Konten Landing</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Scrollable Body */}
      <div id="admin-table-scroll" className="flex-1 min-h-0 overflow-y-auto admin-scrollbar pr-1 sm:pr-2 space-y-6">
        {/* 5 Core Lunar Metric Cards */}
        <div
          data-tour="dashboard-stats"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
        >
          {/* Metric 1: Antrian Cek Mata (Primary) */}
          <Link
            href="/admin/antrian"
            className="group rounded-2xl border-2 border-[#1769ff]/30 bg-[#edf3ff]/40 p-5 hover:border-[#1769ff] hover:bg-white transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1769ff]">
                Antrian Cek Mata
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1769ff] text-white">
                <CalendarCheck className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-3xl font-extrabold text-[#0b1b35] tabular-nums">
                {antrianData.totalInRange}
              </div>
              <div className="text-xs font-bold text-[#d95f18]">
                {waitingAntrian} Menunggu
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#687587] flex items-center justify-between">
              <span>30 hari terakhir (Tegal)</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#1769ff] transform group-hover:translate-x-1 transition-transform" />
            </p>
          </Link>

          {/* Metric 2: Frame */}
          <Link
            href="/admin/katalog-frame"
            className="group rounded-2xl border border-[#dce4ee] bg-white p-5 hover:border-[#1769ff] transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                Katalog Frame
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff] group-hover:bg-[#1769ff] group-hover:text-white transition-colors">
                <Glasses className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-3xl font-extrabold text-[#0b1b35] tabular-nums">
                {totalFrames}
              </div>
              <div className="text-xs font-bold text-[#1769ff]">
                {publishedFrames} Terbit
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#687587] flex items-center justify-between">
              <span>Koleksi bingkai aktif</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </p>
          </Link>

          {/* Metric 3: Softlens */}
          <Link
            href="/admin/softlens"
            className="group rounded-2xl border border-[#dce4ee] bg-white p-5 hover:border-[#1769ff] transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                Katalog Softlens
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff] group-hover:bg-[#1769ff] group-hover:text-white transition-colors">
                <Eye className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-3xl font-extrabold text-[#0b1b35] tabular-nums">
                {totalSoftlens}
              </div>
              <div className="text-xs font-bold text-[#1769ff]">
                {publishedSoftlens} Tersedia
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#687587] flex items-center justify-between">
              <span>Softlens &amp; cairan</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </p>
          </Link>

          {/* Metric 4: Media */}
          <Link
            href="/admin/media"
            className="group rounded-2xl border border-[#dce4ee] bg-white p-5 hover:border-[#1769ff] transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                Media Library
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff] group-hover:bg-[#1769ff] group-hover:text-white transition-colors">
                <ImageIcon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-3xl font-extrabold text-[#0b1b35] tabular-nums">
                {totalMedia}
              </div>
              <div className="text-xs font-bold text-[#687587]">Aset</div>
            </div>
            <p className="mt-2 text-[11px] text-[#687587] flex items-center justify-between">
              <span>Foto produk &amp; studio</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </p>
          </Link>

          {/* Metric 5: Promo */}
          <Link
            href="/admin/promosi"
            className="group rounded-2xl border border-[#dce4ee] bg-white p-5 hover:border-[#1769ff] transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                Promo &amp; IG
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff] group-hover:bg-[#1769ff] group-hover:text-white transition-colors">
                <Megaphone className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-3xl font-extrabold text-[#0b1b35] tabular-nums">
                {activePromos}
              </div>
              <div className="text-xs font-bold text-[#687587]">
                {totalPromos} Total
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#687587] flex items-center justify-between">
              <span>Terhubung @lunareyewear.co</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </p>
          </Link>
        </div>

        {/* Live Antrian Cek Mata Masuk Panel */}
        <div className="rounded-3xl border border-[#dce4ee] bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#eef2f7] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff]">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1b35]">
                  Antrian Cek Mata Terbaru
                </h3>
                <p className="text-xs text-[#687587]">
                  Pendaftaran langsung dari form Jadwalkan Cek Mata di website Lunar Eyewear Tegal
                </p>
              </div>
            </div>
            <Link
              href="/admin/antrian"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769ff] px-4 py-2 text-xs font-bold text-white hover:bg-[#1052d4] transition-colors self-start sm:self-auto"
            >
              <span>Buka Daftar Antrian</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentAntrian.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#dce4ee] bg-[#f7f9fc] p-6 text-center text-xs text-[#687587]">
              Belum ada pendaftaran antrian cek mata dalam 30 hari terakhir. Setiap pengunjung yang mengisi form <strong>Jadwalkan cek mata</strong> di beranda akan otomatis muncul di sini.
            </div>
          ) : (
            <div className="divide-y divide-[#eef2f7]">
              {recentAntrian.map((b) => (
                <div
                  key={b.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono font-bold text-[#1769ff] bg-[#edf3ff] px-2.5 py-1 rounded-lg shrink-0">
                      {b.queueCode}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#0b1b35] truncate">{b.customerName}</p>
                      <p className="text-[11px] text-[#687587]">
                        {b.customerPhone} · {b.bookingDate} ({b.bookingTime})
                        {b.notes ? ` · ${b.notes}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f7f9fc] border border-[#dce4ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#0b1b35]">
                      <MapPin className="h-3 w-3 text-[#1769ff]" />
                      {b.city}
                    </span>
                    <span className="rounded-full bg-[#fff4ed] border border-[#ffd8be] px-2.5 py-0.5 text-[11px] font-bold text-[#d95f18]">
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visitor Analytics Overview */}
        {overviewAnalytics && (
          <div className="rounded-3xl border border-[#dce4ee] bg-white p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#eef2f7] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff]">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#0b1b35]">
                      Statistik Pengunjung Hari Ini
                    </h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf3ff] px-2.5 py-0.5 text-[10.5px] font-bold text-[#1769ff] border border-[#cbd9f6]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1769ff]" />
                      <span>{overviewAnalytics.activeVisitorsNow} Aktif</span>
                    </span>
                  </div>
                  <p className="text-xs text-[#687587] mt-0.5">
                    Analitik lokal Lunar Eyewear · Terpisah dari log audit admin
                  </p>
                </div>
              </div>

              <Link
                href="/admin/analytics"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-4 py-2 text-xs font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors self-start sm:self-auto"
              >
                <span>Buka Analitik Lengkap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                  Active Now
                </span>
                <div className="mt-1 text-2xl sm:text-3xl font-black text-[#0b1b35] tabular-nums">
                  {overviewAnalytics.activeVisitorsNow}
                </div>
              </div>
              <div className="rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                  Visitors Today
                </span>
                <div className="mt-1 text-2xl sm:text-3xl font-black text-[#0b1b35] tabular-nums">
                  {overviewAnalytics.visitorsToday}
                </div>
              </div>
              <div className="rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                  Page Views
                </span>
                <div className="mt-1 text-2xl sm:text-3xl font-black text-[#0b1b35] tabular-nums">
                  {overviewAnalytics.pageviewsToday}
                </div>
              </div>
              <div className="rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                  AR &amp; Photobooth
                </span>
                <div className="mt-1 text-2xl sm:text-3xl font-black text-[#1769ff] tabular-nums">
                  {overviewAnalytics.arSessionsSummary + overviewAnalytics.photoboothSessionsSummary}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Two Column: Recent Content & Audit Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-[#1769ff]" />
                <h3 className="text-sm font-bold text-[#0b1b35]">
                  Pembaruan Katalog Terbaru
                </h3>
              </div>
              <span className="text-xs text-[#687587]">5 item terbaru</span>
            </div>

            <div className="rounded-2xl border border-[#dce4ee] bg-white shadow-xs overflow-hidden divide-y divide-[#eef2f7]">
              {recentContent.map((item) => (
                <div
                  key={`${item.module}-${item.id}`}
                  className="flex items-center justify-between p-4 hover:bg-[#f7f9fc] transition-colors"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="rounded-md bg-[#edf3ff] px-2 py-0.5 text-[10px] font-bold text-[#1769ff]">
                        {item.module}
                      </span>
                      <span className="rounded-full bg-[#f7f9fc] border border-[#dce4ee] px-2 py-0.2 text-[10px] font-semibold text-[#0b1b35]">
                        {item.status}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#0b1b35] truncate">
                      {item.title}
                    </div>
                    <div className="text-[10.5px] text-[#687587] mt-0.5">
                      Diperbarui:{" "}
                      {new Date(item.updatedAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <Link
                    href={item.moduleHref}
                    className="flex-shrink-0 rounded-lg p-2 text-[#687587] hover:text-[#1769ff] hover:bg-[#edf3ff] transition-colors"
                    title="Buka modul"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-[#1769ff]" />
                <h3 className="text-sm font-bold text-[#0b1b35]">
                  Aktivitas Admin Terbaru
                </h3>
              </div>
              <Link
                href="/admin/pengguna"
                className="text-xs font-bold text-[#1769ff] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="rounded-2xl border border-[#dce4ee] bg-white p-4 shadow-xs">
              {auditLogs.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#687587]">
                  Belum ada aktivitas admin yang tercatat.
                </div>
              ) : (
                <div className="space-y-3">
                  {auditLogs.slice(0, 5).map((log) => {
                    const deviceName = log.device || (log.details?.device as string | undefined);
                    const isMobile =
                      log.deviceType === "mobile" ||
                      deviceName?.toLowerCase().includes("hp") ||
                      deviceName?.toLowerCase().includes("iphone") ||
                      deviceName?.toLowerCase().includes("android");
                    const isTablet =
                      log.deviceType === "tablet" ||
                      deviceName?.toLowerCase().includes("ipad") ||
                      deviceName?.toLowerCase().includes("tablet");
                    const isAuth = log.module === "auth" || log.action.includes("login");

                    return (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 pb-3 border-b border-[#eef2f7] last:border-b-0 last:pb-0"
                      >
                        <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-[#edf3ff] text-[#1769ff]">
                          {isAuth ? (
                            isMobile ? (
                              <Smartphone className="h-4 w-4" />
                            ) : isTablet ? (
                              <Tablet className="h-4 w-4" />
                            ) : (
                              <Laptop className="h-4 w-4" />
                            )
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-[#0b1b35]">
                              {log.action.toUpperCase()}
                            </span>
                            <span className="rounded-md bg-[#edf3ff] px-1.5 py-0.5 text-[9.5px] font-bold text-[#1769ff]">
                              {log.module}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#0b1b35] mt-0.5 truncate">
                            {log.userName ? (
                              <span>
                                <strong>{log.userName}</strong>{" "}
                                <span className="text-[#687587]">({log.userEmail})</span>
                              </span>
                            ) : (
                              <span>
                                Oleh: <strong>{log.userEmail}</strong>
                              </span>
                            )}
                          </div>
                          {deviceName && (
                            <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#f7f9fc] border border-[#dce4ee] px-2 py-0.5 text-[10px] font-semibold text-[#0b1b35]">
                              <span>{deviceName}</span>
                            </div>
                          )}
                          <div className="text-[10px] text-[#687587] mt-1">
                            {new Date(log.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            WIB
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

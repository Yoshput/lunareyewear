"use client";

import { useState } from "react";
import { useAnalytics } from "@/components/admin/analytics/useAnalytics";
import Link from "next/link";
import {
  Users,
  Eye,
  MousePointer,
  Clock,
  ArrowRight,
  Glasses,
  Camera,
  CalendarCheck,
  TrendingUp,
  FileText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { OverviewMetrics, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function AnalyticsOverviewPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const { active, loading, failed, refresh, data: data } = useAnalytics<OverviewMetrics | null>("overview", filter, null);


  return (
    <div className="space-y-6">
      {failed && <p role="alert" className="text-sm text-red-700">Gagal memuat analitik. Data di bawah belum diperbarui. Coba muat ulang.</p>}
      {!!data?.daysWithoutEvents?.length && (
        <p role="status" className="text-sm text-isy-text-secondary">
          {data.daysWithoutEvents.length === 1 ? "1 hari" : data.daysWithoutEvents.length + " hari"} tanpa rekaman event
          {data.daysWithoutEvents.length <= 7 ? " (" + data.daysWithoutEvents.join(", ") + ")" : ""}.
          Angka nol pada hari tersebut belum memastikan tidak ada kunjungan.
        </p>
      )}
      {!!data?.legacySessionsOnly && (
        <p role="status" className="text-sm text-isy-text-secondary">
          {data.legacySessionsOnly.toLocaleString("id-ID")} sesi lama hanya memiliki ringkasan.
          Angka pengunjung mencakup sesi tersebut. Tampilan halaman dan klik mengikuti rincian yang tersimpan.
        </p>
      )}
      <AnalyticsHeader
        title="Website Analytics Overview"
        description="Pusat pemantauan lalu lintas dan perilaku pengunjung aktual website Lunar Eyewear"
        filter={filter}
        onFilterChange={setFilter}
        activeVisitorsNow={active}
        onRefresh={refresh}
        isRefreshing={loading}
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Pengunjung Aktif (Live)"
          value={active ?? " - "}
          subtitle="Aktivitas dalam 5 menit terakhir"
          icon={Users}
          badge="Live Heartbeat"
        />
        <MetricCard
          title="Total Pengunjung"
          value={data?.visitorsToday || 0}
          subtitle="Pengunjung unik terukur"
          changePct={data?.visitorsChangePct}
          icon={Users}
        />
        <MetricCard
          title="Halaman Dibuka (Views)"
          value={data?.pageviewsToday || 0}
          subtitle="Tampilan halaman aktual"
          changePct={data?.pageviewsChangePct}
          icon={Eye}
        />
        <MetricCard
          title="Total Klik Elemen & CTA"
          value={data?.clicksToday || 0}
          subtitle="Interaksi tombol terdeteksi"
          icon={MousePointer}
        />
      </div>

      {/* Middle Row: 7-Day Traffic Mini Chart & Engagement Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Traffic Trend Visual */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-isy-line pb-4">
            <div>
              <h2 className="text-sm font-bold text-isy-ink uppercase tracking-wider">
                Tren Lalu Lintas (7 Hari Terakhir)
              </h2>
              <p className="text-xs text-isy-text-secondary mt-0.5">
                Perbandingan jumlah pengunjung unik dan page views harian
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
              7 hari hingga akhir periode
            </span>
          </div>

          <div className="mt-5">
            {/* Minimal SVG Bar Chart */}
            <div className="flex h-48 items-end justify-between gap-2 pt-6 pb-2">
              {data?.sevenDaysTraffic?.map((day, idx) => {
                const maxViews = Math.max(1,...data.sevenDaysTraffic.map(d=>Math.max(d.pageviews,d.visitors)));
                const visitorHeight = Math.round(day.visitors / maxViews * 100);
                const viewHeight = Math.max(0, Math.round((day.pageviews / (maxViews || 1)) * 100));
                const shortDate = day.date.slice(5);

                return (
                  <div key={idx} className="flex flex-1 flex-col items-center gap-2 group">
                    <div className="relative w-full flex items-end justify-center gap-0.5 h-36">
                      {/* Tooltip */}
                      <div className="absolute -top-10 hidden rounded-md bg-isy-ink px-2 py-1 text-[10px] font-bold text-white shadow-md group-hover:block z-10 whitespace-nowrap">
                        {day.pageviews} views • {day.visitors} visitor
                      </div>
                      {/* Bar Pageviews */}
                      <div
                        style={{ height: `${viewHeight}%` }}
                        aria-label={day.date+" Page Views "+day.pageviews}
                        className="w-1/3 max-w-[13px] rounded-t-lg bg-isy-emerald transition-all"
                      />
                      <div
                        style={{ height: visitorHeight + "%" }}
                        aria-label={day.date+" Unique Visitors "+day.visitors}
                        className="w-1/3 max-w-[13px] rounded-t-lg bg-isy-green-bright transition-all"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-isy-text-secondary">
                      {shortDate}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 border-t border-isy-line/60 pt-3 text-xs text-isy-text-secondary">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-isy-emerald" />
                <span>Page Views</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-isy-green-bright" />
                <span>Unique Visitors</span>
              </div>
            </div>
          </div>
        </div>

        {/* Engagement Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div>
            <h2 className="text-sm font-bold text-isy-ink uppercase tracking-wider">
              Kualitas Kunjungan
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Tingkat retensi dan atensi pengunjung aktif
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-isy-line/80 bg-isy-mist/50 p-4">
              <div className="flex items-center justify-between text-xs text-isy-text-secondary">
                <span className="font-semibold">Rata-rata Waktu Aktif</span>
                <Clock className="h-4 w-4 text-isy-emerald" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-isy-ink">
                  {data?.avgActiveTimeMinutes ?? 0}
                </span>
                <span className="text-xs font-bold text-isy-text-secondary">Menit / Sesi</span>
              </div>
              <p className="text-[11px] text-isy-text-secondary/80 mt-1">
                Waktu tab aktif, dijeda saat pengguna beralih aplikasi
              </p>
            </div>

            <div className="rounded-xl border border-isy-line/80 bg-isy-mist/50 p-4">
              <div className="flex items-center justify-between text-xs text-isy-text-secondary">
                <span className="font-semibold">Rasio Keluar Cepat (Bounce)</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-isy-ink">
                  {data?.bounceRatePct ?? 0}%
                </span>
                <span className="text-xs font-bold text-emerald-600">Sesi satu halaman</span>
              </div>
              <p className="text-[11px] text-isy-text-secondary/80 mt-1">
                Pengunjung yang menjelajahi lebih dari satu interaksi
              </p>
            </div>
          </div>

          <Link
            href="/admin/analytics/traffic"
            className="flex items-center justify-between rounded-xl bg-isy-emerald px-4 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-isy-emerald/90 transition-all"
          >
            <span>Buka Analisis Lalu Lintas Lengkap</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Feature Highlights: Top Pages & Interactive Features */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Top 3 Pages Card */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-isy-text-secondary">
              Top 3 Halaman Populer
            </span>
            <FileText className="h-4 w-4 text-isy-emerald" />
          </div>
          <div className="space-y-2">
            {data?.topPagesSummary?.map((page, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-xl bg-isy-mist/60 px-3 py-2 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-bold text-isy-ink">{page.name}</p>
                  <p className="text-[10px] text-isy-text-secondary truncate">{page.path}</p>
                </div>
                <span className="font-black text-isy-emerald shrink-0">{page.views} views</span>
              </div>
            ))}
          </div>
          <Link
            href="/admin/analytics/pages"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-isy-emerald hover:underline pt-1"
          >
            <span>Semua Halaman &amp; Zero Visit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* AR Try-On Summary Card */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-isy-text-secondary">
              AR Try-On Sessions
            </span>
            <Glasses className="h-4 w-4 text-isy-emerald" />
          </div>
          <div className="mt-1">
            <span className="text-3xl font-black text-isy-ink">
              {data?.arSessionsSummary || 0}
            </span>
            <span className="text-xs font-semibold text-isy-text-secondary ml-2">Uji Coba Wajah</span>
          </div>
          <p className="text-xs text-isy-text-secondary leading-relaxed">
            Pengunjung yang menguji coba kacamata virtual 2D &amp; 3D langsung di browser.
          </p>
          <Link
            href="/admin/analytics/ar-tryon"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-isy-emerald hover:underline pt-1"
          >
            <span>Detail AR Try-On</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Photobooth Summary Card */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-isy-text-secondary">
              Photobooth Sessions
            </span>
            <Camera className="h-4 w-4 text-isy-emerald" />
          </div>
          <div className="mt-1">
            <span className="text-3xl font-black text-isy-ink">
              {data?.photoboothSessionsSummary || 0}
            </span>
            <span className="text-xs font-semibold text-isy-text-secondary ml-2">Sesi Foto</span>
          </div>
          <p className="text-xs text-isy-text-secondary leading-relaxed">
            Sesi pemotretan interaktif dengan filter visual dan pencetakan/QR download.
          </p>
          <Link
            href="/admin/analytics/photobooth"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-isy-emerald hover:underline pt-1"
          >
            <span>Detail Photobooth</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Booking Interactions Card */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-isy-text-secondary">
              Interaksi Booking &amp; WA
            </span>
            <CalendarCheck className="h-4 w-4 text-isy-emerald" />
          </div>
          <div className="mt-1">
            <span className="text-3xl font-black text-isy-ink">
              {data?.bookingInteractionsSummary || 0}
            </span>
            <span className="text-xs font-semibold text-isy-text-secondary ml-2">Konversi Awal</span>
          </div>
          <p className="text-xs text-isy-text-secondary leading-relaxed">
            Klik formulir antrian cek mata dan konsultasi WhatsApp Lunar Eyewear Tegal.
          </p>
          <Link
            href="/admin/analytics/conversions"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-isy-emerald hover:underline pt-1"
          >
            <span>Detail Konversi</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

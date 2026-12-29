"use client";

import Link from "next/link";

import { useState } from "react";
import { useAnalytics } from "@/components/admin/analytics/useAnalytics";
import {
  Database,
  Cloud,
  Layers,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Download,
  AlertCircle,
  ExternalLink,
  Cpu,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { AnalyticsDateFilter } from "@/lib/analytics/types";

export default function DataSourcesTrackingPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const { active, loading, failed, refresh, data: sourcesData } = useAnalytics<any>("sources", filter, null);


  const cf = sourcesData?.cloudflare;

  return (
    <div className="space-y-6">
      {failed && <p role="alert" className="text-sm text-red-700">Gagal memuat analitik. Data di bawah belum diperbarui. Coba muat ulang.</p>}
      <AnalyticsHeader
        title="Data Sources & Telemetry"
        description="Pusat sinkronisasi sumber data Cloudflare CDN dan penyimpanan analitik internal Lunar Eyewear Tegal"
        filter={filter}
        onFilterChange={setFilter}
        activeVisitorsNow={active}
        onRefresh={refresh}
        isRefreshing={loading}
      />

      {/* Cloudflare CDN Infrastructure Panel */}
      <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
        <div className="border-b border-isy-line pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 border border-orange-200">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
                Cloudflare CDN &amp; Edge Telemetry
              </h2>
              <p className="text-xs text-isy-text-secondary mt-0.5">
                Seluruh zona • WIB {cf?.startDate} - {cf?.endDate} {cf?.dataset === "httpRequestsAdaptiveGroups" ? "• Estimasi adaptif" : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={cf?.available ? "rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200" : "rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 border border-amber-200"}>
              {cf?.available ? "Data tersedia" : cf?.reason || "Belum tersedia"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <div className="rounded-xl border border-isy-line bg-isy-mist/40 p-4">
            <p className="text-xs font-bold text-isy-text-secondary uppercase tracking-wider">
              HTTP Requests
            </p>
            <p className="text-2xl font-black text-isy-ink mt-1">
              {cf?.available ? cf.httpRequests.toLocaleString() : " - "}
            </p>
            <p className="text-[10px] text-isy-text-secondary mt-1">
              *Bukan visitor/pageviews
            </p>
          </div>

          <div className="rounded-xl border border-isy-line bg-isy-mist/40 p-4">
            <p className="text-xs font-bold text-isy-text-secondary uppercase tracking-wider">
              Cache Hit Ratio
            </p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {cf?.cacheHitRatio != null ? cf.cacheHitRatio + "%" : " - "}
            </p>
            <p className="text-[10px] text-emerald-700 font-semibold mt-1">
              Permintaan berstatus HIT / seluruh permintaan
            </p>
          </div>

          <div className="rounded-xl border border-isy-line bg-isy-mist/40 p-4">
            <p className="text-xs font-bold text-isy-text-secondary uppercase tracking-wider">
              Bandwidth CDN
            </p>
            <p className="text-2xl font-black text-isy-ink mt-1">
              {cf?.bandwidthBytes != null ? (cf.bandwidthBytes / 1e6).toLocaleString("id-ID", {maximumFractionDigits:3}) + " MB" : " - "}
            </p>
            <p className="text-[10px] text-isy-text-secondary mt-1">Tersaji via Edge</p>
          </div>

          <div className="rounded-xl border border-isy-line bg-isy-mist/40 p-4">
            <p className="text-xs font-bold text-isy-text-secondary uppercase tracking-wider">
              Security Events Blocked
            </p>
            <p className="text-2xl font-black text-isy-ink mt-1">
              {cf?.securityThreats != null ? (cf.securityLimited ? "≥ " : "") + cf.securityThreats.toLocaleString("id-ID") : "Tidak tersedia"}
            </p>
            <p className="text-[10px] text-isy-text-secondary mt-1">{cf?.securityReason || (cf?.securityLimited ? "Batas hasil tercapai, jumlah minimum" : "Aksi block • Data dapat disampel Cloudflare")}</p>
          </div>
        </div>

        {/* Infrastructure Isolation Notice */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950 flex items-start gap-3">
          <AlertCircle className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold">Prinsip Pemisahan Metrik Infrastruktur:</span> Sesuai standar, HTTP Request jaringan Cloudflare dipisahkan dari User Visitor Analytics. 1 pengunjung yang memuat 30 asset foto frame menghasilkan 31 HTTP requests tetapi hanya 1 Unique Visitor dan 1 Page View.
          </p>
        </div>
      </div>

      {/* Supabase Storage Architecture */}
      <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
        <div className="border-b border-isy-line pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
                Arsitektur Penyimpanan Database &amp; Fallback
              </h2>
              <p className="text-xs text-isy-text-secondary mt-0.5">
                Penyimpanan analitik aktif - {sourcesData?.storage || "belum diketahui"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {[
            { table: "Aktivitas", desc: "Dicatat per bulan dengan ID unik" },
            { table: "Sesi", desc: "Dihitung dari aktivitas pengunjung" },
            { table: "IMI", desc: sourcesData?.imiIntegration?.status || "Belum diverifikasi" },
          ].map((t, idx) => (
            <div key={idx} className="rounded-xl border border-isy-line bg-isy-mist/40 p-3.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-isy-ink">{t.table}</span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              </div>
              <p className="text-isy-text-secondary text-[11px] leading-snug">{t.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Marketing Intelligence (IMI) Metric Mapping */}
      <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
        <div className="border-b border-isy-line pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
                Penyelarasan Metrik First-Party Lunar Eyewear
              </h2>
              <p className="text-xs text-isy-text-secondary mt-0.5">
                Mapping event analitik lokal yang tersimpan di penyimpanan terisolasi Lunar Eyewear
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto admin-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-isy-line bg-isy-mist/50 text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary">
                <th className="py-3 px-4">Website Metric</th>
                <th className="py-3 px-4">IMI Metric Name</th>
                <th className="py-3 px-4">Definisi Bisnis</th>
                <th className="py-3 px-4">Sumber Data Primer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-isy-line/60">
              {[
                {
                  web: "Active Visitors (Live)",
                  imi: "Live Active Sessions",
                  def: "Pengunjung dengan aktivitas terukur dalam 5 menit terakhir",
                  source: "Event website",
                },
                {
                  web: "Unique Visitors",
                  imi: "Unique Web Audience",
                  def: "Pengunjung unik berdasarkan ID anonim aman privasi",
                  source: "ID pengunjung pada event",
                },
                {
                  web: "AR Try-On Sessions",
                  imi: "photobooth_tryon",
                  def: "Uji coba frame kacamata 2D/3D di wajah pengguna",
                  source: "TryOnExperience Telemetry",
                },
                {
                  web: "Photobooth Composites",
                  imi: "photobooth_share",
                  def: "Kolase foto interaktif berhasil dibuat dan siap unduh",
                  source: "Photobooth Engine & R2",
                },
                {
                  web: "Booking Antrian Cek Mata",
                  imi: "antrian_booking",
                  def: "Pendaftaran jadwal cek mata Lunar Eyewear Tegal",
                  source: "Formulir Booking Cabang",
                },
                {
                  web: "WhatsApp Consultations",
                  imi: "wa_lead_inquiry",
                  def: "Klik konsultasi resep dokter atau produk ke CS Cabang",
                  source: "Click Event data-analytics-id",
                },
              ].map((row, idx) => (
                <tr key={idx} className="hover:bg-isy-mist/30">
                  <td className="py-3 px-4 font-bold text-isy-ink">{row.web}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-purple-700">{row.imi}</td>
                  <td className="py-3 px-4 text-isy-text-secondary">{row.def}</td>
                  <td className="py-3 px-4 font-medium text-isy-emerald">{row.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useAnalytics } from "@/components/admin/analytics/useAnalytics";
import {
  Camera,
  Layers,
  QrCode,
  Download,
  Printer,
  CheckCircle2,
  XCircle,
  Smartphone,
  UploadCloud,
  TrendingUp,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { PhotoboothMetrics, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function PhotoboothAnalyticsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const { active, loading, failed, refresh, data: metrics } = useAnalytics<PhotoboothMetrics | null>("photobooth", filter, null);


  return (
    <div className="space-y-6">
      {failed && <p role="alert" className="text-sm text-red-700">Gagal memuat analitik. Data di bawah belum diperbarui. Coba muat ulang.</p>}
      <AnalyticsHeader
        title="Photobooth Analytics"
        description="Analisis aktivitas pemotretan interaktif, pembuatan kolase frame, dan distribusi download hasil foto"
        filter={filter}
        onFilterChange={setFilter}
        activeVisitorsNow={active}
        onRefresh={refresh}
        isRefreshing={loading}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Sesi Photobooth"
          value={metrics?.uniqueSessions || 0}
          subtitle="Sesi unik membuka Photobooth"
          icon={Camera}
        />
        <MetricCard
          title="Kolase Selesai (Composite)"
          value={metrics?.compositesCompleted || 0}
          subtitle="Foto berhasil digabung frame"
          icon={Layers}
        />
        <MetricCard
          title="QR Code Dibuat"
          value={metrics?.qrGenerated || 0}
          subtitle="Tautan download di-generate"
          icon={QrCode}
        />
        <MetricCard
          title="Permintaan Unduh"
          value={metrics?.downloadsCompleted || 0}
          subtitle="Aksi unduh foto atau GIF"
          icon={Download}
        />
      </div>

      {/* Conversion Funnel & Technical Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Photobooth Funnel */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Corong Alur Photobooth (Photobooth Funnel)
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Tingkat keberhasilan dari persiapan kamera hingga file foto diunduh
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {[
              "1. Membuka Halaman Photobooth",
              "2. Kamera Siap (Feed Aktif)",
              "3. Jepretan Foto (Captured)",
              "4. Komposit Kolase Frame Selesai",
              "5. Upload Foto ke Cloud Selesai",
              "6. QR Code Tampil di Layar",
              "7. Permintaan Unduh",
            ].map((label, idx) => {
              const count = metrics?.funnelCounts[idx] ?? 0;
              const total = metrics?.funnelCounts[0] ?? 0;
              return { label, count, pct: total ? Math.round(100 * count / total) : 0 };
            }).map((step, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-isy-ink">{step.label}</span>
                  <span className="font-bold text-isy-emerald">
                    {step.count} ({step.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-isy-emerald rounded-full transition-all duration-500"
                    style={{ width: `${step.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-[11px] text-amber-950 leading-relaxed">
            <span className="font-bold">Integritas Metrik:</span> Setiap sesi dihitung sekali per tahap. QR bersifat opsional. Tombol unduh mencatat permintaan, bukan konfirmasi penyimpanan di perangkat.
          </div>
        </div>

        {/* Device Distribution & Technical Output */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-5">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Distribusi Perangkat &amp; Fitur Tambahan
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Statistik pemanfaatan mode event dan pencetakan
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <Printer className="h-5 w-5 text-isy-emerald mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Klik Cetak Fisik</p>
              <p className="text-2xl font-black text-isy-ink mt-1">
                {metrics?.printsClicked || 0}
              </p>
              <p className="text-[11px] text-isy-text-secondary mt-1">Via QZ Tray / Print</p>
            </div>

            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <XCircle className="h-5 w-5 text-rose-600 mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Sesi Dibatalkan / Gagal</p>
              <p className="text-2xl font-black text-isy-ink mt-1">
                {metrics?.sessionsFailed || 0}
              </p>
              <p className="text-[11px] text-rose-600 font-semibold mt-1">Kegagalan yang terdeteksi</p>
            </div>
          </div>

          <div className="rounded-xl border border-isy-line bg-white p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-isy-ink">
              Rasio Penggunaan Perangkat
            </h4>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary">
              <span>Mobile Smartphone</span>
              <span className="font-bold text-isy-ink">
                {metrics?.deviceBreakdown?.mobile ?? 0}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary">
              <span>Kiosk Tablet Event</span>
              <span className="font-bold text-isy-ink">
                {metrics?.deviceBreakdown?.tablet ?? 0}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary">
              <span>Laptop / Desktop</span>
              <span className="font-bold text-isy-ink">
                {metrics?.deviceBreakdown?.desktop ?? 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

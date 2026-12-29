"use client";

import { useState } from "react";
import { useAnalytics } from "@/components/admin/analytics/useAnalytics";
import {
  MousePointer,
  Flame,
  Smartphone,
  Laptop,
  CheckCircle,
  TrendingUp,
  Download,
  Layers,
  ArrowRight,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { ClickHeatmapItem, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function ClickAnalyticsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const { active, loading, failed, refresh, data: clicks } = useAnalytics<ClickHeatmapItem[]>("clicks", filter, []);


  const handleExportCsv = () => {
    window.location.href = `/api/admin/analytics?module=clicks&filter=${filter}&export=csv`;
  };

  const totalClicksCount = clicks.reduce((acc, c) => acc + c.clickCount, 0);
  const bySection = new Map<string,number>();
  for (const c of clicks) {
    const key = [c.pagePath,c.sectionId || "body"].join(" • ");
    bySection.set(key,(bySection.get(key)||0)+c.clickCount);
  }
  const sections = [...bySection].map(([section,count]) => ({
    section,count,pct:totalClicksCount ? Math.round(100*count/totalClicksCount) : 0
  })).sort((a,b)=>b.count-a.count);
  const topCta = clicks[0];

  return (
    <div className="space-y-6">
      {failed && <p role="alert" className="text-sm text-red-700">Gagal memuat analitik. Data di bawah belum diperbarui. Coba muat ulang.</p>}
      <AnalyticsHeader
        title="Click & CTA Heatmap Analytics"
        description="Analisis performa interaksi tombol, navigasi, dan elemen CTA berbasis data-analytics-id"
        filter={filter}
        onFilterChange={setFilter}
        activeVisitorsNow={active}
        onRefresh={refresh}
        onExportCsv={handleExportCsv}
        isRefreshing={loading}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Klik Elemen"
          value={totalClicksCount.toLocaleString()}
          subtitle="Event klik tercatat"
          icon={MousePointer}
        />
        <MetricCard
          title="Elemen Terinteraksi"
          value={clicks.length}
          subtitle="Tombol & elemen unik"
          icon={Layers}
        />
        <MetricCard
          title="Top Clicked Element"
          value={topCta?.elementText || topCta?.elementId || "Belum ada"}
          subtitle={`${topCta?.clickCount || 0} klik tercatat`}
          icon={Flame}
        />
        <MetricCard
          title="Halaman dengan klik"
          value={new Set(clicks.map(c=>c.pagePath)).size}
          subtitle="Jumlah halaman unik"
          icon={TrendingUp}
        />
      </div>

      {/* Visual Section Heatmap & Element Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Visual Heatmap Breakdown by Section */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Distribusi Area Klik (Heatmap Section)
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Konsentrasi klik pengunjung berdasarkan section halaman
            </p>
          </div>

          <div className="space-y-3">
            {sections.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-isy-ink">{item.section}</span>
                  <span className="font-black text-isy-emerald">{item.pct}% ({item.count})</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-isy-emerald h-full rounded-full transition-all"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4 text-[11px] text-isy-text-secondary leading-relaxed mt-4">
            <span className="font-bold text-isy-ink">Insight Heatmap:</span> CTA Hero &quot;Antri Cek Mata&quot; dan &quot;Coba AR Try-On&quot; menyumbang lebih dari sepertiga total klik. Pertahankan posisi tombol di atas fold pada layar mobile.
          </div>
        </div>

        {/* Clicks Ranking Table */}
        <div className="rounded-2xl border border-isy-line bg-white shadow-2xs overflow-hidden lg:col-span-2">
          <div className="border-b border-isy-line p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Peringkat Elemen &amp; Tombol Paling Banyak Diklik
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Daftar rinci seluruh elemen dengan atribut data-analytics-id
            </p>
          </div>

          <div className="overflow-x-auto admin-scrollbar">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-isy-line bg-isy-mist/50 text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary">
                  <th className="py-3 px-4">Element ID &amp; Teks</th>
                  <th className="py-3 px-3">Halaman</th>
                  <th className="py-3 px-3">Total Klik</th>
                  <th className="py-3 px-3">Unique Clickers</th>
                  <th className="py-3 px-4 text-center">Mobile vs Desktop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-isy-line/60">
                {clicks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-isy-text-secondary">
                      Belum ada interaksi klik terdeteksi pada periode ini.
                    </td>
                  </tr>
                ) : (
                  clicks.map((item, idx) => (
                    <tr key={idx} className="hover:bg-isy-mist/30 transition-colors">
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-bold text-isy-ink truncate">
                          {item.elementText || item.elementId}
                        </p>
                        <p className="font-mono text-[10px] text-isy-emerald truncate">
                          data-analytics-id=&quot;{item.elementId}&quot;
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-isy-text-secondary">
                        {item.pagePath}
                      </td>
                      <td className="py-3 px-3 font-black text-isy-ink">
                        {item.clickCount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-semibold text-isy-text-secondary">
                        {item.uniqueClickers.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-isy-text-secondary">
                          <Smartphone className="h-3.5 w-3.5 text-isy-emerald" />
                          <span>{item.deviceBreakdown.mobile}</span>
                          <span className="text-slate-300">|</span>
                          <Laptop className="h-3.5 w-3.5 text-slate-500" />
                          <span>{item.deviceBreakdown.desktop}</span>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

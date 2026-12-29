"use client";

import { useMemo, useState } from "react";
import { useAnalytics } from "@/components/admin/analytics/useAnalytics";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import {
  MapPin,
  Building2,
  Compass,
  Search,
  Info,
  Navigation,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { AnalyticsDateFilter } from "@/lib/analytics/types";
import type { LocationsReport } from "@/lib/analytics/geo";

type BranchView = "all" | "candidate" | "existing";

export default function LocationsAnalyticsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("30d");
  const [branchView, setBranchView] = useState<BranchView>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { active, loading, failed, refresh, data } = useAnalytics<LocationsReport | null>(
    "locations",
    filter,
    null
  );

  // Strictly show 100% GPS-verified locations only (zero ISP gateway estimates)
  const filteredCities = useMemo(() => {
    const list = data?.gpsCities || [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((item) => {
      if (branchView === "candidate" && item.isExistingBranch) return false;
      if (branchView === "existing" && !item.isExistingBranch) return false;
      if (q) {
        return (
          item.city.toLowerCase().includes(q) ||
          item.region.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, branchView, searchQuery]);

  const maxSessions = useMemo(
    () => Math.max(1, ...filteredCities.map((c) => c.sessions)),
    [filteredCities]
  );

  const handleExportCsv = () => {
    window.open(`/api/admin/analytics?module=locations&filter=${filter}&export=csv`, "_blank");
  };

  return (
    <div className="space-y-6">
      {failed && (
        <p role="alert" className="text-sm text-red-700">
          Gagal memuat data lokasi pengunjung. Coba muat ulang halaman.
        </p>
      )}

      <AnalyticsHeader
        title="Lokasi Pengunjung (GPS Akurat)"
        description="Data kota/kecamatan asli di Indonesia dari pengunjung yang menyetujui izin lokasi GPS"
        filter={filter}
        onFilterChange={setFilter}
        activeVisitorsNow={active}
        onRefresh={refresh}
        onExportCsv={handleExportCsv}
        isRefreshing={loading}
      />

      {/* KPI Summary Cards - 100% GPS Verified */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Sesi GPS Akurat"
          value={data?.gpsTotalSessions ?? 0}
          subtitle="Pengunjung yang mengizinkan lokasi GPS"
          icon={Navigation}
        />
        <MetricCard
          title="Kota / Kecamatan Unik"
          value={data?.gpsUniqueCities ?? 0}
          subtitle="Wilayah asli terverifikasi GPS"
          icon={MapPin}
        />
        <MetricCard
          title="Wilayah Terbanyak"
          value={data?.topGpsCity ? data.topGpsCity.city : " - "}
          subtitle={
            data?.topGpsCity
              ? `${data.topGpsCity.sessions.toLocaleString("id-ID")} sesi (${data.topGpsCity.pct}%)`
              : "Belum ada data GPS"
          }
          icon={TrendingUp}
        />
        <MetricCard
          title="Kandidat Cabang Baru #1"
          value={data?.topGpsCandidateCity ? data.topGpsCandidateCity.city : " - "}
          subtitle={
            data?.topGpsCandidateCity
              ? `${data.topGpsCandidateCity.sessions.toLocaleString("id-ID")} sesi di luar area Tegal`
              : "Belum ada data luar cabang"
          }
          icon={ShieldCheck}
        />
      </div>

      {/* Existing vs Candidate Comparison */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-isy-forest">
            <Building2 className="h-4 w-4" />
            <span>Area Toko Tegal &amp; Slawi (GPS)</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-isy-ink tabular-nums">
            {(data?.existingBranchSessions ?? 0).toLocaleString("id-ID")} sesi
          </p>
          <p className="mt-1 text-xs text-isy-text-secondary">
            Kota Tegal & Sekitarnya
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <Compass className="h-4 w-4" />
            <span>Luar Kota Cabang - Potensi Ekspansi (GPS)</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-900 tabular-nums">
            {(data?.outsideBranchSessions ?? 0).toLocaleString("id-ID")} sesi
          </p>
          <p className="mt-1 text-xs text-emerald-800/80">
            100% dari titik lokasi GPS pengunjung (mis. Brebes, Pemalang, Pekalongan, Cirebon).
          </p>
        </div>
      </div>

      {/* City Ranking Table */}
      <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 border-b border-isy-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Peringkat Kota / Kecamatan (Terverifikasi GPS)
            </h2>
            <p className="mt-0.5 text-xs text-isy-text-secondary">
              Hanya menampilkan lokasi asli sesuai titik GPS pengunjung - bebas bias gateway provider internet (ISP)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Branch Filter Pills */}
            <div className="inline-flex rounded-xl border border-isy-line bg-slate-50 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setBranchView("all")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  branchView === "all"
                    ? "bg-white text-isy-ink shadow-2xs"
                    : "text-isy-text-secondary hover:text-isy-ink"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setBranchView("candidate")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  branchView === "candidate"
                    ? "bg-emerald-700 text-white shadow-2xs"
                    : "text-isy-text-secondary hover:text-isy-ink"
                }`}
              >
                Luar Cabang
              </button>
              <button
                type="button"
                onClick={() => setBranchView("existing")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  branchView === "existing"
                    ? "bg-white text-isy-ink shadow-2xs"
                    : "text-isy-text-secondary hover:text-isy-ink"
                }`}
              >
                Cabang Existing
              </button>
            </div>

            {/* Search Input */}
            <div className="flex items-center gap-1.5 rounded-xl border border-isy-line bg-white px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-isy-text-secondary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kota/kecamatan..."
                className="w-36 bg-transparent text-xs text-isy-ink outline-none placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {filteredCities.length === 0 ? (
            <div className="py-12 text-center">
              <Navigation className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-isy-ink">
                Belum ada data lokasi GPS pada periode ini
              </p>
              <p className="mt-1 max-w-md mx-auto text-xs text-isy-text-secondary">
                Data akan langsung tercatat otomatis setiap kali pengunjung menyetujui{" "}
                <strong>Aktifkan Lokasi</strong> di landing page atau tombol <strong>Cek Cabang Terdekat (GPS)</strong>.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-isy-line text-[11px] uppercase tracking-wider text-isy-text-secondary">
                  <th className="py-2.5 pr-3 w-10">#</th>
                  <th className="py-2.5 pr-4">Kota / Kecamatan</th>
                  <th className="py-2.5 pr-4">Provinsi</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Halaman Masuk</th>
                  <th className="py-2.5 pr-4 text-right">Sesi GPS</th>
                  <th className="py-2.5 w-40">Distribusi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-isy-line/60">
                {filteredCities.map((c, idx) => (
                  <tr key={`${c.city}-${c.region}`} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-semibold text-isy-text-secondary tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 pr-4 font-bold text-isy-ink">{c.city}</td>
                    <td className="py-3 pr-4 text-isy-text-secondary">{c.region}</td>
                    <td className="py-3 pr-4">
                      {c.isExistingBranch ? (
                        <span className="inline-flex items-center rounded-full bg-isy-mist px-2 py-0.5 text-[11px] font-semibold text-isy-forest">
                          Cabang Existing
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          Kandidat Baru
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[11px] text-isy-text-secondary">
                      {c.topEntryPage}
                    </td>
                    <td className="py-3 pr-4 text-right font-bold text-isy-ink tabular-nums">
                      {c.sessions.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              c.isExistingBranch ? "bg-isy-forest" : "bg-emerald-600"
                            }`}
                            style={{ width: `${Math.max(4, Math.round((c.sessions / maxSessions) * 100))}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-semibold text-isy-text-secondary tabular-nums">
                          {c.pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Privacy & Accuracy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-isy-line bg-slate-50/80 p-4 text-xs text-isy-text-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-isy-forest" />
        <p className="leading-relaxed">
          <strong className="text-isy-ink">100% Data Terverifikasi GPS:</strong> Seluruh angka di halaman ini hanya
          berasal dari pengunjung yang menyetujui izin lokasi GPS (baik saat prompt awal landing page maupun tombol{" "}
          <em>Cek Cabang Terdekat</em>). Data estimasi IP ISP tidak lagi dicampur agar tidak membingungkan tim
          manajemen. Koordinat rumah &amp; alamat detail pengunjung <strong>tidak pernah disimpan</strong> - hanya nama
          kecamatan/kota dan provinsi secara anonim.
        </p>
      </div>
    </div>
  );
}

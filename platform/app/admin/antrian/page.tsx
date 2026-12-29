"use client";

import { useEffect, useState, useCallback } from "react";
import {
  CalendarCheck,
  Search,
  MapPin,
  Download,
  RefreshCw,
  Plus,
  MessageCircle,
  Trash2,
  X,
} from "lucide-react";
import {
  AntrianBooking,
  AntrianSource,
  AntrianStatus,
} from "@/lib/db/antrianRepository";

type PeriodFilter = "1d" | "7d" | "30d" | "all";

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "1d", label: "Hari Ini" },
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "all", label: "Semua" },
];

const STATUS_BADGE: Record<AntrianStatus, string> = {
  Menunggu: "bg-[#fff4ed] text-[#d95f18] border-[#ffd8be]",
  Dikonfirmasi: "bg-[#edf3ff] text-[#1769ff] border-[#cbd9f6]",
  Selesai: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Batal: "bg-rose-50 text-rose-700 border-rose-200",
};

const SOURCE_LABEL: Record<AntrianSource, string> = {
  website: "Website Lunar",
  whatsapp: "WhatsApp",
  direct: "Datang Langsung",
  promo: "Instagram / Promo",
  marketplace: "Marketplace",
  shopee: "Shopee",
};

export default function AdminAntrianPage() {
  const [filter, setFilter] = useState<PeriodFilter>("30d");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  const [bookings, setBookings] = useState<AntrianBooking[]>([]);
  const [totalInRange, setTotalInRange] = useState<number>(0);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>({});
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCity, setNewCity] = useState("Tegal");
  const [newCustomCity, setNewCustomCity] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newTime, setNewTime] = useState("13:00");
  const [newSource, setNewSource] = useState<AntrianSource>("website");
  const [newNotes, setNewNotes] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [savingNew, setSavingNew] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        filter,
        city: selectedCity,
        status: selectedStatus,
        source: selectedSource,
        search,
      });
      const res = await fetch(`/api/admin/antrian?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) {
          setBookings(json.bookings || []);
          setTotalInRange(json.totalInRange || 0);
          setCityCounts(json.cityCounts || {});
          setStatusCounts(json.statusCounts || {});
        }
      }
    } catch (err) {
      console.error("Error loading antrian:", err);
    } finally {
      setLoading(false);
    }
  }, [filter, selectedCity, selectedStatus, selectedSource, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchBookings();
    }, 160);
    return () => clearTimeout(t);
  }, [fetchBookings]);

  const handleStatusChange = async (id: string, status: AntrianStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/antrian", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status } : b))
        );
        fetchBookings();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Hapus data antrian atas nama "${name}"?`)) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/antrian?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        fetchBookings();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const finalCity = newCity === "Lainnya" ? newCustomCity.trim() : newCity;
    if (!finalCity) {
      setAddError("Masukkan nama kota terlebih dahulu.");
      return;
    }

    setSavingNew(true);
    try {
      const res = await fetch("/api/admin/antrian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: newName,
          customerPhone: newPhone,
          city: finalCity,
          branch: "tegal",
          bookingDate: newDate,
          bookingTime: newTime,
          source: newSource,
          notes: newNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAddError(json.error || "Gagal menyimpan data antrian.");
        return;
      }

      setIsAddOpen(false);
      setNewName("");
      setNewPhone("");
      setNewNotes("");
      setNewCustomCity("");
      fetchBookings();
    } catch {
      setAddError("Terjadi kesalahan jaringan.");
    } finally {
      setSavingNew(false);
    }
  };

  const handleExportCsv = () => {
    const qs = new URLSearchParams({
      filter,
      city: selectedCity,
      status: selectedStatus,
      source: selectedSource,
      search,
      export: "csv",
    });
    window.open(`/api/admin/antrian?${qs.toString()}`, "_blank");
  };

  const cityEntries = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6 pt-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-inter text-xl sm:text-2xl font-bold text-[#0b1b35] flex items-center gap-2.5">
            <CalendarCheck className="h-6 w-6 text-[#1769ff]" />
            <span>Antrian Cek Mata Lunar Tegal</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#687587] mt-1">
            Daftar antrian pemeriksaan mata otomatis dari website Lunar Eyewear Tegal (Ruko Langon Square No.2) serta pencatatan manual toko.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769ff] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1052d4] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Catat Antrian</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-white px-3.5 py-2 text-xs font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={fetchBookings}
            aria-label="Muat ulang daftar antrian"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-xs font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Period Filter + Area & Status Breakdown */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl border border-[#dce4ee] bg-white p-1 gap-1">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  filter === opt.value
                    ? "bg-[#0b1b35] text-white"
                    : "text-[#687587] hover:text-[#0b1b35]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#687587]">
            <span>Menunggu: <strong className="text-[#d95f18]">{statusCounts.Menunggu || 0}</strong></span>
            <span>·</span>
            <span>Dikonfirmasi: <strong className="text-[#1769ff]">{statusCounts.Dikonfirmasi || 0}</strong></span>
            <span>·</span>
            <span>Selesai: <strong className="text-emerald-700">{statusCounts.Selesai || 0}</strong></span>
          </div>
        </div>

        {/* Area Breakdown Cards (Tegal, Slawi & Lainnya) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setSelectedCity("all")}
            className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              selectedCity === "all"
                ? "border-[#1769ff] bg-[#edf3ff]/60 ring-1 ring-[#1769ff]"
                : "border-[#dce4ee] bg-white hover:border-[#1769ff]/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                Semua Area
              </span>
              <MapPin className="h-4 w-4 text-[#1769ff]" />
            </div>
            <p className="mt-2 text-2xl font-black text-[#0b1b35] tabular-nums">
              {totalInRange}
            </p>
          </button>

          {cityEntries.map(([cityName, count]) => {
            const isSelected = selectedCity.toLowerCase() === cityName.toLowerCase();
            return (
              <button
                key={cityName}
                type="button"
                onClick={() => setSelectedCity(isSelected ? "all" : cityName)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#1769ff] bg-[#edf3ff]/60 ring-1 ring-[#1769ff]"
                    : "border-[#dce4ee] bg-white hover:border-[#1769ff]/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#687587] truncate">
                    {cityName}
                  </span>
                  <MapPin className="h-4 w-4 text-[#1769ff]/70 shrink-0" />
                </div>
                <p className="mt-2 text-2xl font-black text-[#0b1b35] tabular-nums">
                  {count}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-[#dce4ee] bg-white p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#687587]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pelanggan, no WA, kode antrian, atau area..."
            className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] pl-9 pr-3 py-2 text-xs text-[#0b1b35] focus:border-[#1769ff] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Filter Status"
            className="rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-xs font-semibold text-[#0b1b35] focus:border-[#1769ff] focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Dikonfirmasi">Dikonfirmasi</option>
            <option value="Selesai">Selesai</option>
            <option value="Batal">Batal</option>
          </select>

          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            aria-label="Filter Sumber"
            className="rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-xs font-semibold text-[#0b1b35] focus:border-[#1769ff] focus:outline-none"
          >
            <option value="all">Semua Sumber</option>
            <option value="website">Website Lunar</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="direct">Datang Langsung</option>
            <option value="promo">Instagram / Promo</option>
            <option value="marketplace">Marketplace</option>
            <option value="shopee">Shopee</option>
          </select>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl border border-[#dce4ee] bg-white p-8 text-center text-xs text-[#687587]">
            Memuat data antrian cek mata...
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-[#dce4ee] bg-white p-8 text-center text-xs text-[#687587]">
            Belum ada data antrian cek mata pada filter ini.
          </div>
        ) : (
          bookings.map((b) => {
            const waDigits = b.customerPhone.replace(/\D/g, "");
            const waHref = waDigits
              ? `https://wa.me/${waDigits.startsWith("0") ? "62" + waDigits.slice(1) : waDigits}`
              : null;
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-[#dce4ee] bg-white p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-[#0b1b35]">{b.customerName}</p>
                    <p className="text-[11px] text-[#687587] tabular-nums">
                      {b.customerPhone} · <span className="font-mono text-[#1769ff]">{b.queueCode}</span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#edf3ff] px-2.5 py-0.5 text-[11px] font-bold text-[#1769ff] shrink-0">
                    <MapPin className="h-3 w-3" />
                    {b.city}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#687587] bg-[#f7f9fc] rounded-xl px-3 py-2">
                  <span>
                    Jadwal: <strong className="text-[#0b1b35]">{b.bookingDate}</strong> ({b.bookingTime})
                  </span>
                  <span className="rounded border border-[#dce4ee] bg-white px-2 py-0.5 font-semibold text-[#0b1b35]">
                    {SOURCE_LABEL[b.source] || b.source}
                  </span>
                </div>

                {b.notes && (
                  <p className="text-[11px] text-[#0b1b35] bg-[#f7f9fc] rounded-lg px-3 py-1.5 border border-[#eef2f7]">
                    Catatan: {b.notes}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <select
                    value={b.status}
                    disabled={updatingId === b.id}
                    onChange={(e) =>
                      handleStatusChange(b.id, e.target.value as AntrianStatus)
                    }
                    aria-label={`Status ${b.customerName}`}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer focus:outline-none ${
                      STATUS_BADGE[b.status]
                    }`}
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Dikonfirmasi">Dikonfirmasi</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Batal">Batal</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#cbd9f6] bg-[#edf3ff] px-3 py-1.5 text-[11px] font-bold text-[#1769ff]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WA</span>
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={updatingId === b.id}
                      onClick={() => handleDelete(b.id, b.customerName)}
                      aria-label={`Hapus ${b.customerName}`}
                      className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-[#dce4ee] bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#dce4ee] bg-[#f7f9fc] text-[11px] font-bold uppercase tracking-wider text-[#687587]">
                <th className="px-4 py-3">Kode Antrian</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Jadwal Kunjungan</th>
                <th className="px-4 py-3">Sumber</th>
                <th className="px-4 py-3">Catatan / Keluhan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f7] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#687587]">
                    Memuat data antrian cek mata...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#687587]">
                    Belum ada data antrian cek mata pada filter ini.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const waDigits = b.customerPhone.replace(/\D/g, "");
                  const waHref = waDigits
                    ? `https://wa.me/${waDigits.startsWith("0") ? "62" + waDigits.slice(1) : waDigits}`
                    : null;

                  return (
                    <tr key={b.id} className="hover:bg-[#f7f9fc] transition-colors">
                      <td className="px-4 py-3.5 font-mono font-bold text-[#1769ff] whitespace-nowrap">
                        {b.queueCode}
                        <span className="block text-[10px] font-sans font-normal text-[#687587]">
                          {new Date(b.createdAt).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#0b1b35]">{b.customerName}</p>
                        <p className="text-[11px] text-[#687587] tabular-nums">
                          {b.customerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#edf3ff] px-2.5 py-0.5 text-[11px] font-bold text-[#1769ff]">
                          <MapPin className="h-3 w-3" />
                          {b.city}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-[#0b1b35]">{b.bookingDate}</p>
                        <p className="text-[11px] text-[#687587]">{b.bookingTime}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-md border border-[#dce4ee] bg-[#f7f9fc] px-2 py-0.5 text-[11px] font-semibold text-[#0b1b35]">
                          {SOURCE_LABEL[b.source] || b.source}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-[220px]">
                        <span className="text-[11px] text-[#687587] line-clamp-2">
                          {b.notes || "-"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          value={b.status}
                          disabled={updatingId === b.id}
                          onChange={(e) =>
                            handleStatusChange(b.id, e.target.value as AntrianStatus)
                          }
                          aria-label={`Status ${b.customerName}`}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer focus:outline-none ${
                            STATUS_BADGE[b.status]
                          }`}
                        >
                          <option value="Menunggu">Menunggu</option>
                          <option value="Dikonfirmasi">Dikonfirmasi</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Batal">Batal</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#cbd9f6] bg-[#edf3ff] px-2.5 py-1 text-[11px] font-bold text-[#1769ff] hover:bg-[#1769ff] hover:text-white transition-colors"
                            >
                              <MessageCircle className="h-3 w-3" />
                              <span>Chat WA</span>
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={updatingId === b.id}
                            onClick={() => handleDelete(b.id, b.customerName)}
                            title="Hapus antrian"
                            aria-label={`Hapus ${b.customerName}`}
                            className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Manual Queue Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b35]/50 p-4"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 border border-[#dce4ee]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#eef2f7] pb-3">
              <h2 className="text-base font-bold text-[#0b1b35]">
                Catat Antrian Cek Mata Baru
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1 text-[#687587] hover:bg-[#edf3ff] hover:text-[#1769ff] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              {addError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">
                  {addError}
                </div>
              )}

              <div>
                <label className="block font-bold text-[#0b1b35] mb-1">Nama Pelanggan</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] placeholder:text-slate-400 focus:border-[#1769ff] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#0b1b35] mb-1">No. WhatsApp</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] placeholder:text-slate-400 focus:border-[#1769ff] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0b1b35] mb-1">Area / Kota</label>
                  <select
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] focus:border-[#1769ff] focus:outline-none"
                  >
                    <option value="Tegal">Kota Tegal</option>
                    <option value="Slawi">Slawi / Kab. Tegal</option>
                    <option value="Lainnya">Kota Lainnya...</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#0b1b35] mb-1">Sumber</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as AntrianSource)}
                    className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] focus:border-[#1769ff] focus:outline-none"
                  >
                    <option value="website">Website Lunar</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="direct">Datang Langsung</option>
                    <option value="promo">Instagram / Promo</option>
                    <option value="marketplace">Marketplace</option>
                    <option value="shopee">Shopee</option>
                  </select>
                </div>
              </div>

              {newCity === "Lainnya" && (
                <div>
                  <label className="block font-bold text-[#0b1b35] mb-1">Nama Kota</label>
                  <input
                    type="text"
                    required
                    value={newCustomCity}
                    onChange={(e) => setNewCustomCity(e.target.value)}
                    placeholder="Contoh: Brebes / Pemalang"
                    className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] placeholder:text-slate-400 focus:border-[#1769ff] focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0b1b35] mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] focus:border-[#1769ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0b1b35] mb-1">Jam</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] focus:border-[#1769ff] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#0b1b35] mb-1">Catatan / Keluhan (Opsional)</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Contoh: Cek minus & silinder, ganti lensa blueray"
                  className="w-full rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-[#0b1b35] placeholder:text-slate-400 focus:border-[#1769ff] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-xl border border-[#dce4ee] px-4 py-2 font-bold text-[#687587] hover:bg-[#f7f9fc] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="rounded-xl bg-[#1769ff] px-4 py-2 font-bold text-white hover:bg-[#1052d4] disabled:opacity-50 cursor-pointer"
                >
                  {savingNew ? "Menyimpan..." : "Simpan Antrian"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

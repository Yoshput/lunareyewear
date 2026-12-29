"use client";

import React, { useState } from "react";
import Navbar from "@/components/ui/Navbar";
import SiteFooter from "@/components/ui/SiteFooter";
import {
  ArrowLeft,
  Calendar,
  User,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import { CS_BRANCHES } from "@/components/ui/ContactCSModal";

export default function HomeServicePage() {
  const currentBranch = CS_BRANCHES[0];

  const [formData, setFormData] = useState({
    nama: "",
    whatsapp: "",
    alamat: "",
    tanggal: "",
    waktu: "10:00",
    jumlahOrang: "1 - 2 Orang",
    layanan: ["Periksa Mata Komputerisasi", "Pilihan Frame Kacamata di Rumah"],
    catatan: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    id: string;
    waUrl: string;
  } | null>(null);

  const layananOptions = [
    "Periksa Mata Komputerisasi",
    "Pilihan Frame Kacamata di Rumah",
    "Ganti Lensa (Minus/Silinder/Bluechromic)",
    "Pemeriksaan Mata Lansia / Tirah Baring",
    "Konsultasi Softlens",
  ];

  const handleLayananToggle = (item: string) => {
    setFormData((prev) => {
      const exists = prev.layanan.includes(item);
      return {
        ...prev,
        layanan: exists
          ? prev.layanan.filter((l) => l !== item)
          : [...prev.layanan, item],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.nama || !formData.whatsapp || !formData.alamat || !formData.tanggal) {
      alert("Mohon lengkapi nama, nomor WhatsApp, alamat, dan tanggal kunjungan.");
      setIsSubmitting(false);
      return;
    }

    try {
      const bookingData = {
        nama: formData.nama,
        whatsapp: formData.whatsapp,
        cabang: currentBranch.name,
        alamat: formData.alamat,
        jadwal: `${formData.tanggal} pukul ${formData.waktu} WIB`,
        jumlahOrang: formData.jumlahOrang,
        layanan: formData.layanan,
        catatan: formData.catatan,
      };

      const res = await fetch("/api/home-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      const json = await res.json();
      const bookingId = json.data?.id || `HS-${Date.now().toString(36).toUpperCase()}`;

      const message = `Halo CS Lunar Eyewear,

Saya ingin melakukan pemesanan jadwal *Home Service (Periksa Mata di Rumah/Kantor)*:

Nama Pemesan: ${formData.nama}
No. WhatsApp: ${formData.whatsapp}
Alamat Kunjungan:
${formData.alamat}

Jadwal Kunjungan: ${formData.tanggal} pukul ${formData.waktu} WIB
Jumlah Orang: ${formData.jumlahOrang}
Layanan yang Dibutuhkan:
${formData.layanan.map((l) => `- ${l}`).join("\n")}
${formData.catatan ? `\nCatatan Khusus: ${formData.catatan}` : ""}

(ID Booking Web: #${bookingId})

Mohon konfirmasi ketersediaan jadwal tim refraksionis ke lokasi saya. Terima kasih!`;

      const encoded = encodeURIComponent(message);
      const waUrl = `https://wa.me/${currentBranch.phoneWa}?text=${encoded}`;

      setSubmittedData({
        id: bookingId,
        waUrl,
      });

      if (typeof window !== "undefined") {
        window.open(waUrl, "_blank");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kendala saat mengirim booking. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0b1b35] flex flex-col justify-between">
      <Navbar />

      <div className="pt-4 sm:pt-6 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Top Navigation Row */}
        <div className="flex items-center justify-between w-full mb-6 sm:mb-8">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-4 py-2 font-inter text-xs font-semibold text-[#0b1b35] shadow-[0_2px_8px_rgba(11,27,53,0.04)] transition-all hover:border-[#0d52d6] hover:text-[#0d52d6] active:scale-[0.97]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Beranda</span>
          </a>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-sans text-[#0b1b35] tracking-tight mb-3 text-center">
            Home Service Lunar Eyewear
          </h1>
          <p className="text-xs sm:text-sm text-[#4f5d6e] leading-relaxed max-w-xl mx-auto text-center">
            Tidak sempat ke optik? Tim optometri kami siap datang langsung ke rumah atau kantor Anda dengan membawa alat pemeriksaan lengkap dan 100+ pilihan frame kacamata.
          </p>
        </div>

        {/* Home Service Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-10">
          <div className="rounded-2xl border border-[#dce4ee] bg-white p-5 text-center shadow-xs">
            <h2 className="text-sm font-bold text-[#0b1b35] mb-1">Alat Komputer Lengkap</h2>
            <p className="text-xs text-[#4f5d6e] leading-relaxed">
              Pemeriksaan visus refraksi presisi standar optik
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce4ee] bg-white p-5 text-center shadow-xs">
            <h2 className="text-sm font-bold text-[#0b1b35] mb-1">Bawa 100+ Frame Pilihan</h2>
            <p className="text-xs text-[#4f5d6e] leading-relaxed">
              Bisa coba langsung santai bareng keluarga di rumah
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce4ee] bg-white p-5 text-center shadow-xs">
            <h2 className="text-sm font-bold text-[#0b1b35] mb-1">Ramah Lansia dan Balita</h2>
            <p className="text-xs text-[#4f5d6e] leading-relaxed">
              Cocok untuk orang tua yang sulit bepergian keluar
            </p>
          </div>
        </div>

        {/* Clean form-only notice */}
        <section className="mb-8 rounded-2xl border border-dashed border-[#cfd9e6] bg-white/80 px-5 py-4 text-center text-xs text-[#4f5d6e]">
          Dokumentasi foto layanan Home Service sedang disiapkan. Silakan langsung isi formulir penjadwalan di bawah ini untuk booking kunjungan tim optik kami.
        </section>

        {/* Home Service Form */}
        <div className="rounded-3xl border border-[#dce4ee] bg-white p-6 sm:p-10 shadow-[0_8px_32px_rgba(11,27,53,0.04)]">
          {submittedData ? (
            <div className="text-center py-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-[#edf3ff] text-[#0d52d6] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0d4fd1] bg-[#edf3ff] px-3 py-1 rounded-full border border-[#cbd9f6]">
                Pemesanan Tercatat
              </span>
              <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#0b1b35] mt-3 mb-2">
                Booking Home Service Berhasil
              </h2>
              <p className="text-xs sm:text-sm text-[#4f5d6e] max-w-md mx-auto leading-relaxed mb-6">
                Permintaan Home Service Lunar Eyewear telah tercatat dengan ID{" "}
                <span className="font-mono font-bold text-[#0b1b35] bg-[#edf3ff] px-2 py-0.5 rounded">
                  #{submittedData.id}
                </span>
                . Lanjutkan ke WhatsApp CS kami untuk konfirmasi jam kedatangan.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                <a
                  href={submittedData.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#c2410c] px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-md hover:bg-[#9a3412] transition-all active:scale-95 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Buka Chat WhatsApp CS Lunar</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedData(null)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#dce4ee] bg-[#f7f9fc] px-5 py-3 text-xs font-semibold text-[#0b1b35] hover:bg-[#edf3ff] transition-all active:scale-95 cursor-pointer"
                >
                  <span>Pesan Jadwal Lain</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center sm:text-left pb-3 border-b border-[#eef2f7]">
                <h2 className="font-sans text-xl sm:text-2xl font-extrabold text-[#0b1b35]">
                  Atur Jadwal Kunjungan ke Tempat Anda
                </h2>
                <p className="text-xs text-[#4f5d6e] mt-1">
                  Isi data di bawah ini untuk mengonfirmasi jadwal tim refraksionis ke lokasi Anda.
                </p>
              </div>

              {/* Step 1: Data Pemesan & Alamat */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b1b35] mb-1 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#0d52d6]" />
                  <span>1. Data Pemesan dan Lokasi Kunjungan</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="hs-nama" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      id="hs-nama"
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="hs-wa" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      id="hs-wa"
                      type="tel"
                      required
                      placeholder="Contoh: 081234567890"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="hs-alamat" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                    Alamat Lengkap Kunjungan (Rumah / Kantor) *
                  </label>
                  <textarea
                    id="hs-alamat"
                    required
                    rows={2}
                    placeholder="Contoh: Jl. Werkudoro No. 12, Slerok, Tegal Timur, Kota Tegal"
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                  />
                </div>
              </div>

              {/* Step 2: Waktu & Jumlah Orang */}
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b1b35] mb-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0d52d6]" />
                  <span>2. Jadwal dan Jumlah Orang yang Diperiksa</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label htmlFor="hs-tanggal" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Tanggal Kunjungan *
                    </label>
                    <input
                      id="hs-tanggal"
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={formData.tanggal}
                      onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="hs-waktu" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Perkiraan Jam
                    </label>
                    <select
                      id="hs-waktu"
                      value={formData.waktu}
                      onChange={(e) => setFormData({ ...formData, waktu: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                    >
                      <option value="09:00">09:00 WIB (Pagi)</option>
                      <option value="10:00">10:00 WIB (Pagi)</option>
                      <option value="11:00">11:00 WIB (Siang)</option>
                      <option value="13:00">13:00 WIB (Siang)</option>
                      <option value="14:00">14:00 WIB (Sore)</option>
                      <option value="15:30">15:30 WIB (Sore)</option>
                      <option value="16:30">16:30 WIB (Sore)</option>
                      <option value="19:00">19:00 WIB (Malam)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="hs-orang" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Jumlah Orang yang Periksa
                    </label>
                    <select
                      id="hs-orang"
                      value={formData.jumlahOrang}
                      onChange={(e) => setFormData({ ...formData, jumlahOrang: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                    >
                      <option value="1 Orang">1 Orang</option>
                      <option value="2 Orang">2 Orang</option>
                      <option value="3 - 4 Orang (Keluarga)">3 - 4 Orang (Keluarga)</option>
                      <option value="5 - 10 Orang (Rombongan)">5 - 10 Orang (Rombongan)</option>
                      <option value="Lebih dari 10 Orang (Kantor/Komunitas)">Lebih dari 10 Orang (Kantor/Komunitas)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                    Layanan yang Diinginkan
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {layananOptions.map((opt) => {
                      const isChecked = formData.layanan.includes(opt);
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "bg-[#edf3ff] border-[#0d52d6]/40 text-[#0b1b35] font-semibold"
                              : "bg-[#f7f9fc] border-[#dce4ee] text-[#4f5d6e] hover:bg-[#edf3ff]/60"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleLayananToggle(opt)}
                            className="rounded accent-[#0d52d6] h-4 w-4"
                          />
                          <span className="text-xs">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="hs-catatan" className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                    Keluhan Mata / Catatan Tambahan (Opsional)
                  </label>
                  <input
                    id="hs-catatan"
                    type="text"
                    placeholder="Contoh: Mata sering perih di depan laptop, ingin coba frame bulat titanium"
                    value={formData.catatan}
                    onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] text-base sm:text-xs text-[#0b1b35] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#0d52d6] transition-all"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-[#eef2f7]">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-full bg-[#c2410c] text-white text-xs sm:text-sm font-bold hover:bg-[#9a3412] transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? "Menyiapkan Jadwal..."
                      : "Booking Home Service via WhatsApp CS Lunar"}
                  </span>
                </button>
                <p className="text-[11px] text-center text-[#4f5d6e] mt-2">
                  Setelah klik kirim, sistem akan langsung menghubungkan Anda ke WhatsApp CS Lunar Eyewear ({currentBranch.phoneDisplay}) untuk konfirmasi jam kedatangan.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

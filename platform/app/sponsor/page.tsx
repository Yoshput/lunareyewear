"use client";

import React, { useState } from "react";
import Navbar from "@/components/ui/Navbar";
import SiteFooter from "@/components/ui/SiteFooter";
import {
  ArrowLeft,
  Send,
  CheckCircle2,
  FileText,
  Building2,
  Camera,
  ExternalLink,
  MessageCircle,
  HelpCircle,
  ShieldCheck,
  Award,
  UploadCloud,
  FileCheck,
  X,
  RefreshCw,
  QrCode,
  Info,
} from "lucide-react";
import SponsorQRModal from "@/components/admin/SponsorQRModal";

const MARKETING_WHATSAPP_NUMBER = "6287778683766";
const MARKETING_WHATSAPP_DISPLAY = "0877-7868-3766";

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export default function SponsorPage() {
  const [formData, setFormData] = useState({
    nama: "",
    instansi: "",
    whatsapp: "",
    email: "",
    cabang: "Tegal",
    namaKegiatan: "",
    tanggalKegiatan: "",
    targetPeserta: "",
    resumeKegiatan: "",
    bentukSponsor: [] as string[],
    proposalUrl: "",
  });

  const [proposalMode, setProposalMode] = useState<"upload" | "link">("upload");
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileInfo, setUploadedFileInfo] = useState<{
    name: string;
    originalSize: string;
    finalSize: string;
    savedPercentage: number;
    url: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    id: string;
    namaKegiatan?: string;
    instansi?: string;
    cabang?: string;
    tanggalKegiatan?: string;
    waUrl?: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  const bentukOptions = [
    "Voucher Diskon Peserta",
    "Stan Cek Mata Gratis di Lokasi",
    "Photobooth AR Event",
    "Merchandise dan Doorprize Kacamata",
    "Dana Sponsorship",
    "Media Partner / Publikasi",
  ];

  const handleCheckbox = (option: string) => {
    setFormData((prev) => {
      const exists = prev.bentukSponsor.includes(option);
      if (exists) {
        return {
          ...prev,
          bentukSponsor: prev.bentukSponsor.filter((o) => o !== option),
        };
      }
      return {
        ...prev,
        bentukSponsor: [...prev.bentukSponsor, option],
      };
    });
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setUploadError("Hanya file dokumen format PDF (.pdf) yang diperbolehkan.");
      return;
    }

    if (file.size > 40 * 1024 * 1024) {
      setUploadError("Ukuran file melebihi batas 40MB. Silakan gunakan opsi Link Cloud.");
      return;
    }

    setUploadError(null);
    setIsUploadingFile(true);

    try {
      const presignRes = await fetch("/api/sponsor/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type || "application/pdf",
          fileSize: file.size,
        }),
      });

      const presignJson = await presignRes.json();

      if (presignRes.ok && presignJson.success && presignJson.uploadUrl) {
        const r2UploadRes = await fetch(presignJson.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/pdf" },
          body: file,
        });

        if (r2UploadRes.ok) {
          setUploadedFileInfo({
            name: file.name,
            originalSize: formatBytes(file.size),
            finalSize: formatBytes(file.size),
            savedPercentage: 0,
            url: presignJson.publicUrl,
          });
          setFormData((prev) => ({ ...prev, proposalUrl: presignJson.publicUrl }));
          return;
        }
      }

      const data = new FormData();
      data.append("file", file);

      const res = await fetch("/api/sponsor/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setUploadedFileInfo({
          name: file.name,
          originalSize: formatBytes(json.originalSize),
          finalSize: formatBytes(json.finalSize),
          savedPercentage: json.savedPercentage || 0,
          url: json.url,
        });
        setFormData((prev) => ({ ...prev, proposalUrl: json.url }));
      } else {
        setUploadError(
          json.error ||
            "Gagal mengunggah file. Jika ukuran file besar, gunakan opsi Link Cloud (Google Drive)."
        );
      }
    } catch {
      setUploadError("Gagal mengunggah file PDF proposal. Periksa koneksi internet Anda.");
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFileInfo(null);
    setUploadError(null);
    setFormData((prev) => ({ ...prev, proposalUrl: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    if (!formData.nama || !formData.instansi || !formData.whatsapp || !formData.namaKegiatan) {
      setErrorMsg("Mohon lengkapi seluruh kolom wajib bertanda bintang (*).");
      setIsSubmitting(false);
      return;
    }

    if (formData.bentukSponsor.length === 0) {
      setErrorMsg("Mohon pilih minimal 1 bentuk kemitraan yang diajukan.");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/sponsor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal mengajukan proposal");
      }

      const proposalId = json.data?.id || `SP-${Date.now().toString(36).toUpperCase()}`;

      const rawPeserta = (formData.targetPeserta || "").trim();
      const cleanPeserta = rawPeserta.replace(/\s*orang$/i, "").trim();
      const displayPeserta = cleanPeserta ? `${cleanPeserta} orang` : "-";

      const proposalLinkDisplay = formData.proposalUrl
        ? formData.proposalUrl.startsWith("/") && typeof window !== "undefined"
          ? `${window.location.origin}${formData.proposalUrl}`
          : formData.proposalUrl
        : "Akan dilampirkan via chat WhatsApp";

      const message = `*PENGAJUAN PROPOSAL SPONSORSHIP*
*Lunar Eyewear Tegal*
----------------------------

Halo Kak Yossika (Tim Marketing Lunar Eyewear),
Saya bermaksud mengajukan proposal sponsorship untuk kegiatan kami:

*1. DETAIL ACARA DAN PENYELENGGARA*
- Nama Acara: *${formData.namaKegiatan}*
- Penyelenggara: ${formData.instansi}
- Penanggung Jawab (PIC): ${formData.nama}
- No. WhatsApp PIC: ${formData.whatsapp}
- Area Kegiatan: Lunar Eyewear ${formData.cabang}
- Tanggal Acara: ${formData.tanggalKegiatan || "-"}
- Target Peserta: ${displayPeserta}
- Bentuk Kerjasama: ${formData.bentukSponsor.join(", ")}

*2. RINGKASAN KEGIATAN*
"${formData.resumeKegiatan || "Terlampir lengkap di dalam berkas proposal resmi."}"

*3. BERKAS DOKUMEN PROPOSAL*
${proposalLinkDisplay}

----------------------------
*ID Registrasi Web:* #${proposalId}

Mohon kesediaan waktu Kak Yossika untuk berdiskusi lebih lanjut mengenai bentuk kemitraan ini. Terima kasih banyak!`;

      const encodedMessage = encodeURIComponent(message);
      const waUrl = `https://wa.me/${MARKETING_WHATSAPP_NUMBER}?text=${encodedMessage}`;

      setSubmittedData({
        id: proposalId,
        namaKegiatan: formData.namaKegiatan,
        instansi: formData.instansi,
        cabang: formData.cabang,
        tanggalKegiatan: formData.tanggalKegiatan,
        waUrl,
      });

      if (typeof window !== "undefined") {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan koneksi. Silakan coba lagi.";
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickConsultMessage = encodeURIComponent(
    "Halo Kak Yossika (Tim Marketing Lunar Eyewear Tegal), saya mau konsultasi mengenai kemitraan sponsorship acara."
  );

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0b1b35] flex flex-col justify-between">
      <Navbar />

      <div className="pt-6 sm:pt-10 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between w-full mb-7 sm:mb-9">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-4 py-2 font-inter text-xs font-semibold text-[#0b1b35] shadow-[0_2px_8px_rgba(11,27,53,0.04)] transition-all hover:border-[#1769ff] hover:text-[#1769ff] active:scale-[0.97]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Beranda</span>
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsQRModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#dce4ee] text-xs font-semibold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-all cursor-pointer"
              title="Buka QR Barcode Standee Meja Sponsor"
            >
              <QrCode className="w-3.5 h-3.5 text-[#1769ff]" />
              <span>Barcode Sponsor</span>
            </button>
            <span className="text-[11px] font-medium text-[#687587] hidden sm:inline">
              Official Partnership · Lunar Eyewear Tegal
            </span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-11">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769ff] mb-2">
            Sponsorship &amp; Kolaborasi · Tegal
          </p>
          <h1 className="font-inter text-3xl sm:text-5xl font-bold text-[#0b1b35] tracking-tight mb-3">
            Ajukan Kerjasama Sponsorship
          </h1>
          <p className="text-xs sm:text-sm text-[#526175] leading-relaxed max-w-xl mx-auto">
            Dukung kesuksesan event kampus, sekolah, komunitas, dan instansimu bersama Lunar Eyewear Tegal. Data pengajuan otomatis tercatat di sistem kami dan terhubung ke WhatsApp Tim Marketing.
          </p>
        </div>

        {/* Value Proposition Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-9">
          <div className="rounded-2xl border border-[#dce4ee] bg-white p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-[#edf3ff] text-[#1769ff] flex items-center justify-center mb-2.5">
              <Award className="w-5 h-5 stroke-[1.75]" />
            </div>
            <h2 className="font-inter text-xs font-bold text-[#0b1b35]">Voucher Diskon</h2>
            <p className="text-[11px] text-[#687587] mt-1">
              Voucher belanja kacamata untuk seluruh peserta
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce4ee] bg-white p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-[#edf3ff] text-[#1769ff] flex items-center justify-center mb-2.5">
              <ShieldCheck className="w-5 h-5 stroke-[1.75]" />
            </div>
            <h2 className="font-inter text-xs font-bold text-[#0b1b35]">Stan Cek Mata</h2>
            <p className="text-[11px] text-[#687587] mt-1">
              Pemeriksaan visus komputer gratis di lokasi acara
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce4ee] bg-white p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-[#edf3ff] text-[#1769ff] flex items-center justify-center mb-2.5">
              <Camera className="w-5 h-5 stroke-[1.75]" />
            </div>
            <h2 className="font-inter text-xs font-bold text-[#0b1b35]">Photobooth AR</h2>
            <p className="text-[11px] text-[#687587] mt-1">
              Interaktif live try-on kacamata untuk crowd event
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce4ee] bg-white p-4 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-[#edf3ff] text-[#1769ff] flex items-center justify-center mb-2.5">
              <Building2 className="w-5 h-5 stroke-[1.75]" />
            </div>
            <h2 className="font-inter text-xs font-bold text-[#0b1b35]">Dukungan Dana</h2>
            <p className="text-[11px] text-[#687587] mt-1">
              Dana sponsorship dan goodie bag merchandise
            </p>
          </div>
        </div>

        {/* Sponsorship Application Form */}
        <div className="rounded-3xl border border-[#dce4ee] bg-white p-6 sm:p-10 shadow-[0_12px_32px_rgba(11,27,53,0.05)]">
          {submittedData ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-[#edf3ff] text-[#1769ff] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1769ff] bg-[#edf3ff] px-3 py-1 rounded-full border border-[#cbd9f6]">
                Terdaftar di Sistem CMS Lunar
              </span>
              <h2 className="font-inter text-2xl sm:text-3xl font-bold text-[#0b1b35] mt-3 mb-2">
                Proposal Sponsorship Berhasil Terkirim
              </h2>
              <p className="text-xs sm:text-sm text-[#526175] max-w-lg mx-auto leading-relaxed mb-6">
                Data proposal kegiatan Anda telah tercatat resmi dengan nomor registrasi{" "}
                <span className="font-mono font-bold text-[#0b1b35] bg-[#f4f7fb] px-2 py-0.5 rounded border border-[#dce4ee]">
                  #{submittedData.id}
                </span>
                .
              </p>

              {/* Ringkasan Pengajuan */}
              <div className="max-w-md mx-auto bg-[#f7f9fc] border border-[#dce4ee] rounded-2xl p-4 sm:p-5 text-left mb-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[#dce4ee]">
                  <span className="text-[#687587]">Nama Kegiatan</span>
                  <span className="font-bold text-[#0b1b35] text-right">
                    {submittedData.namaKegiatan}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[#dce4ee]">
                  <span className="text-[#687587]">Penyelenggara</span>
                  <span className="font-medium text-[#0b1b35] text-right">
                    {submittedData.instansi}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pb-2 border-b border-[#dce4ee]">
                  <span className="text-[#687587]">Area Kegiatan</span>
                  <span className="font-semibold text-[#1769ff] text-right">
                    Lunar Eyewear {submittedData.cabang}
                  </span>
                </div>
                {submittedData.tanggalKegiatan && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#687587]">Tanggal Acara</span>
                    <span className="text-[#0b1b35] text-right">
                      {submittedData.tanggalKegiatan}
                    </span>
                  </div>
                )}
              </div>

              {/* Alur Evaluasi */}
              <div className="max-w-md mx-auto bg-[#edf3ff]/70 border border-[#cbd9f6] rounded-2xl p-4 text-left mb-6">
                <h3 className="text-xs font-bold text-[#0b1b35] mb-1 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[#1769ff]" />
                  <span>Alur Evaluasi dan Konfirmasi</span>
                </h3>
                <p className="text-[11px] text-[#526175] leading-relaxed">
                  Proposal Anda telah masuk ke panel kurasi Tim Marketing Lunar Eyewear. Klik tombol di bawah untuk langsung melanjutkan konfirmasi via WhatsApp ke{" "}
                  <strong>{MARKETING_WHATSAPP_DISPLAY}</strong> dengan template otomatis.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                {submittedData.waUrl && (
                  <a
                    href={submittedData.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1769ff] px-6 py-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1052d4] transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Kirim via WhatsApp Marketing</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedData(null);
                    setUploadedFileInfo(null);
                    setFormData({
                      nama: "",
                      instansi: "",
                      whatsapp: "",
                      email: "",
                      cabang: "Tegal",
                      namaKegiatan: "",
                      tanggalKegiatan: "",
                      targetPeserta: "",
                      resumeKegiatan: "",
                      bentukSponsor: [],
                      proposalUrl: "",
                    });
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#dce4ee] bg-white px-5 py-3 text-xs font-semibold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-all cursor-pointer"
                >
                  <span>Ajukan Proposal Lain</span>
                </button>

                <a
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#dce4ee] bg-[#f7f9fc] px-5 py-3 text-xs font-semibold text-[#526175] hover:text-[#0b1b35] transition-all"
                >
                  <span>Beranda</span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              {/* Section 1: Data PIC & Lembaga */}
              <div>
                <h2 className="font-inter text-sm font-bold uppercase tracking-wider text-[#0b1b35] mb-4 pb-2.5 border-b border-[#eef2f7] flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#1769ff]" />
                  <span>1. Identitas Penyelenggara dan Kontak</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Nama Penanggung Jawab (PIC) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Lembaga / Kampus / Komunitas <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: BEM Universitas Pancasakti Tegal / Karang Taruna"
                      value={formData.instansi}
                      onChange={(e) => setFormData({ ...formData, instansi: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Nomor WhatsApp PIC <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#687587] font-semibold">
                        +62
                      </span>
                      <input
                        type="tel"
                        required
                        placeholder="81234567890"
                        value={formData.whatsapp.replace(/^(\+?62|0)/, "")}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            whatsapp: "0" + e.target.value.replace(/\D/g, ""),
                          })
                        }
                        className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Email Resmi (Opsional)
                    </label>
                    <input
                      type="email"
                      placeholder="panitia@kampus.ac.id"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Detail Kegiatan */}
              <div>
                <h2 className="font-inter text-sm font-bold uppercase tracking-wider text-[#0b1b35] mb-4 pb-2.5 border-b border-[#eef2f7] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#1769ff]" />
                  <span>2. Detail Acara dan Target Audiens</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Nama Kegiatan / Acara <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Seminar Nasional Kesehatan Mata 2026"
                      value={formData.namaKegiatan}
                      onChange={(e) => setFormData({ ...formData, namaKegiatan: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Area Lokasi Acara <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.cabang}
                      onChange={(e) => setFormData({ ...formData, cabang: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all cursor-pointer"
                    >
                      <option value="Tegal">Kota Tegal</option>
                      <option value="Slawi & Kabupaten Tegal">Slawi &amp; Kabupaten Tegal</option>
                      <option value="Brebes / Pemalang / Regional">Brebes / Pemalang / Regional</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Tanggal Pelaksanaan
                    </label>
                    <input
                      type="date"
                      value={formData.tanggalKegiatan}
                      onChange={(e) =>
                        setFormData({ ...formData, tanggalKegiatan: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Target Jumlah Peserta
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: 300 - 500 orang"
                      value={formData.targetPeserta}
                      onChange={(e) => setFormData({ ...formData, targetPeserta: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                    Bentuk Kemitraan yang Diajukan (Boleh Pilih Lebih dari Satu){" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                    {bentukOptions.map((opt) => {
                      const isChecked = formData.bentukSponsor.includes(opt);
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "bg-[#edf3ff] border-[#1769ff]/50 text-[#0b1b35] font-semibold"
                              : "bg-[#f7f9fc] border-[#dce4ee] text-[#526175] hover:border-[#1769ff]/40"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleCheckbox(opt)}
                            className="rounded accent-[#1769ff] h-4 w-4"
                          />
                          <span className="text-xs">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                    Resume / Ringkasan Singkat Kegiatan
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ceritakan gambaran singkat acara, tujuan, dan bagaimana Lunar Eyewear Tegal dapat berkolaborasi..."
                    value={formData.resumeKegiatan}
                    onChange={(e) => setFormData({ ...formData, resumeKegiatan: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                  />
                </div>
              </div>

              {/* Section 3: Berkas / Link Proposal */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#eef2f7]">
                  <h2 className="font-inter text-sm font-bold uppercase tracking-wider text-[#0b1b35] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#1769ff]" />
                    <span>3. Berkas Proposal Kegiatan</span>
                  </h2>

                  <div className="inline-flex rounded-xl bg-[#f4f7fb] p-1 border border-[#dce4ee] text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setProposalMode("upload")}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        proposalMode === "upload"
                          ? "bg-white text-[#1769ff] shadow-2xs font-bold"
                          : "text-[#687587] hover:text-[#0b1b35]"
                      }`}
                    >
                      Upload File PDF Langsung
                    </button>
                    <button
                      type="button"
                      onClick={() => setProposalMode("link")}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        proposalMode === "link"
                          ? "bg-white text-[#1769ff] shadow-2xs font-bold"
                          : "text-[#687587] hover:text-[#0b1b35]"
                      }`}
                    >
                      Gunakan Link Cloud (Drive)
                    </button>
                  </div>
                </div>

                {proposalMode === "upload" ? (
                  <div className="space-y-3">
                    {uploadedFileInfo ? (
                      <div className="p-4 rounded-2xl border border-[#1769ff]/30 bg-[#edf3ff]/70 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#1769ff] text-white flex items-center justify-center shrink-0">
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0b1b35] truncate">
                              {uploadedFileInfo.name}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#526175]">
                              <span>{uploadedFileInfo.originalSize}</span>
                              <span>·</span>
                              <span className="text-[#1769ff] font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Proposal Siap Diajukan</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="p-2 rounded-xl text-[#687587] hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                          title="Ganti Dokumen"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : isUploadingFile ? (
                      <div className="p-8 rounded-2xl border-2 border-dashed border-[#1769ff]/50 bg-[#edf3ff]/40 text-center space-y-2">
                        <RefreshCw className="w-6 h-6 mx-auto text-[#1769ff] animate-spin" />
                        <p className="text-xs font-bold text-[#0b1b35]">
                          Mengunggah Dokumen Proposal...
                        </p>
                        <p className="text-[11px] text-[#687587] max-w-sm mx-auto">
                          Mohon tunggu sebentar, berkas sedang diproses ke server Lunar Eyewear.
                        </p>
                      </div>
                    ) : (
                      <label className="group relative block rounded-2xl border-2 border-dashed border-[#cfd9e6] hover:border-[#1769ff] bg-[#f7f9fc] hover:bg-[#edf3ff]/40 p-6 sm:p-8 text-center transition-all cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file);
                          }}
                        />
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-[#dce4ee] group-hover:border-[#1769ff] text-[#687587] group-hover:text-[#1769ff] flex items-center justify-center mb-3 transition-colors">
                          <UploadCloud className="w-6 h-6 stroke-[1.75]" />
                        </div>
                        <p className="text-xs font-bold text-[#0b1b35] group-hover:text-[#1769ff] transition-colors">
                          Klik untuk Memilih File PDF Proposal atau Seret ke Sini
                        </p>
                        <p className="text-[11px] text-[#687587] mt-1">
                          Format resmi <strong>.PDF</strong> (Maksimal 25MB).
                        </p>
                        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#dce4ee] text-[10.5px] font-semibold text-[#526175]">
                          <ShieldCheck className="w-3 h-3 text-[#1769ff]" />
                          <span>Otomatis tersimpan ke Panel Admin CMS Lunar</span>
                        </div>
                      </label>
                    )}

                    {uploadError && (
                      <p className="text-rose-700 text-xs font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                        {uploadError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-[#0b1b35] mb-1.5">
                      Link File Proposal (Google Drive / Dropbox / Cloud Link)
                    </label>
                    <input
                      type="url"
                      placeholder="https://drive.google.com/file/d/..."
                      value={formData.proposalUrl}
                      onChange={(e) => setFormData({ ...formData, proposalUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce4ee] bg-white text-sm sm:text-xs text-[#0b1b35] focus:outline-none focus:ring-2 focus:ring-[#1769ff]/25 focus:border-[#1769ff] transition-all"
                    />
                    <div className="mt-2 p-3 rounded-xl bg-[#f7f9fc] border border-[#dce4ee] text-[11px] text-[#526175] flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-[#1769ff] shrink-0 mt-0.5" />
                      <span>
                        <strong>Tips Google Drive:</strong> Pastikan hak akses file proposal telah diatur ke{" "}
                        <em>&ldquo;Siapa saja yang memiliki link (Anyone with the link)&rdquo;</em> agar tim marketing dapat langsung meninjau tanpa izin manual.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-[#eef2f7]">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-full bg-[#1769ff] text-white text-xs sm:text-sm font-semibold hover:bg-[#1052d4] transition-all active:scale-[0.99] shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "Mengirimkan Pengajuan..." : "Kirim Pengajuan Sponsorship"}</span>
                </button>
                <p className="text-[11px] text-center text-[#687587] mt-2.5">
                  Setelah submit, data tersimpan di Admin CMS Lunar dan otomatis mengarahkan ke WhatsApp Staff Marketing ({MARKETING_WHATSAPP_DISPLAY}).
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Fast Contact Callout */}
        <div className="mt-8 p-5 sm:p-6 rounded-3xl border border-[#dce4ee] bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="w-10 h-10 rounded-2xl bg-[#edf3ff] text-[#1769ff] flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-inter text-xs font-bold text-[#0b1b35]">
                Ada Pertanyaan Kemitraan Cepat?
              </h2>
              <p className="text-[11px] text-[#526175]">
                Hubungi langsung Tim Marketing Lunar Eyewear via WhatsApp:{" "}
                <strong className="text-[#0b1b35]">{MARKETING_WHATSAPP_DISPLAY}</strong>
              </p>
            </div>
          </div>

          <a
            href={`https://wa.me/${MARKETING_WHATSAPP_NUMBER}?text=${quickConsultMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-4 py-2.5 rounded-full border border-[#1769ff] bg-white text-[#1769ff] hover:bg-[#1769ff] hover:text-white text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            <span>Chat WhatsApp Marketing</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <SponsorQRModal isOpen={isQRModalOpen} onClose={() => setIsQRModalOpen(false)} />
      <SiteFooter />
    </main>
  );
}

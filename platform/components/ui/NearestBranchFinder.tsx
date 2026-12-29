"use client";

import { useState } from "react";
import { MapPin, Navigation, Loader2, ExternalLink } from "lucide-react";

interface NearestBranchResult {
  location: {
    city: string;
    region: string;
    country: string;
  } | null;
  nearestBranch: {
    id: string;
    name: string;
    city: string;
    address: string;
    hours: string;
    distanceKm: number;
    directionsUrl: string;
  } | null;
}

interface NearestBranchFinderProps {
  onBranchFound?: (branchId: string) => void;
}

export default function NearestBranchFinder({ onBranchFound }: NearestBranchFinderProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [result, setResult] = useState<NearestBranchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFindNearest = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setStatus("error");
      setErrorMsg("Browser Anda tidak mendukung fitur lokasi GPS.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch("/api/analytics/geo-gps", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              pagePath: window.location.pathname || "/",
            }),
          });
          const data = await res.json();
          if (data?.ok && data?.nearestBranch) {
            setResult({
              location: data.location || null,
              nearestBranch: data.nearestBranch,
            });
            setStatus("success");
            onBranchFound?.(data.nearestBranch.id);
          } else {
            setStatus("error");
            setErrorMsg("Gagal mendeteksi cabang terdekat. Silakan coba lagi.");
          }
        } catch {
          setStatus("error");
          setErrorMsg("Koneksi terputus saat mengecek cabang terdekat.");
        }
      },
      (err) => {
        setStatus("error");
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMsg("Izin lokasi belum diaktifkan. Kamu tetap bisa memilih cabang secara manual di bawah.");
        } else if (err.code === err.TIMEOUT) {
          setErrorMsg("Waktu deteksi GPS habis. Pastikan GPS HP/laptop aktif lalu coba lagi.");
        } else {
          setErrorMsg("Lokasi GPS tidak tersedia saat ini. Pilih cabang manual di bawah.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  return (
    <div className="mb-5 flex flex-col items-center">
      {status !== "success" && (
        <button
          type="button"
          onClick={handleFindNearest}
          disabled={status === "loading"}
          className="inline-flex items-center gap-2 rounded-full border border-[#1769ff]/25 bg-white px-4 py-2 text-xs font-semibold text-[#1769ff] shadow-2xs transition-all hover:border-[#1769ff] hover:bg-[#1769ff] hover:text-white active:scale-95 disabled:opacity-60"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Mendeteksi lokasi GPS...</span>
            </>
          ) : (
            <>
              <Navigation className="h-3.5 w-3.5" />
              <span>Cek Cabang Terdekat dari Lokasimu (GPS)</span>
            </>
          )}
        </button>
      )}

      {status === "error" && errorMsg && (
        <p className="mt-2 max-w-md text-center text-[11px] font-medium text-[#687587]">
          {errorMsg}
        </p>
      )}

      {status === "success" && result?.nearestBranch && (
        <div className="flex w-full max-w-2xl flex-col gap-2 rounded-2xl border border-[#1769ff]/20 bg-white px-4 py-3 text-left shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1769ff]/10 text-[#1769ff]">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="text-xs leading-relaxed text-[#0b1b35]">
              {result.location?.city && (
                <p className="text-[11px] font-medium text-[#687587]">
                  Lokasimu terdeteksi di{" "}
                  <strong className="text-[#0b1b35]">
                    {result.location.city}
                    {result.location.region && result.location.region !== "-"
                      ? `, ${result.location.region}`
                      : ""}
                  </strong>
                </p>
              )}
              <p className="font-semibold text-[#1769ff]">
                Cabang terdekat: {result.nearestBranch.name}{" "}
                <span className="font-bold text-[#1769ff]">
                  (±{result.nearestBranch.distanceKm.toLocaleString("id-ID")} km)
                </span>
              </p>
            </div>
          </div>

          <a
            href={result.nearestBranch.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1769ff] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1052d4]"
          >
            <span>Rute Google Maps</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </div>
  );
}

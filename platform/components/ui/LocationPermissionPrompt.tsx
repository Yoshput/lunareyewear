"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MapPin, Navigation, Loader2, X, ExternalLink } from "lucide-react";
import { CONSENT_EVENT, privatePage, readConsent } from "@/lib/analytics/consent";

const PROMPT_DISMISSED_KEY = "isy_gps_prompt_dismissed_v1";
const SESSION_RECORDED_KEY = "isy_gps_recorded_v1";

interface NearestResult {
  city: string;
  region: string;
  branchName: string;
  distanceKm: number;
  directionsUrl: string;
}

export default function LocationPermissionPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NearestResult | null>(null);
  const [errorText, setErrorText] = useState("");

  const sendCoords = async (lat: number, lng: number, showFeedback: boolean) => {
    try {
      const res = await fetch("/api/analytics/geo-gps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat,
          lng,
          pagePath: window.location.pathname || "/",
        }),
      });
      const data = await res.json();
      try {
        sessionStorage.setItem(SESSION_RECORDED_KEY, "1");
      } catch {}

      if (showFeedback && data?.ok && data?.nearestBranch) {
        setResult({
          city: data.location?.city || "",
          region: data.location?.region || "",
          branchName: data.nearestBranch.name,
          distanceKm: data.nearestBranch.distanceKm,
          directionsUrl: data.nearestBranch.directionsUrl,
        });
      }
    } catch {
      if (showFeedback) {
        setErrorText("Gagal memproses lokasi. Silakan coba lagi.");
      }
    } finally {
      if (showFeedback) setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (location.hostname.startsWith("admin.") || privatePage(pathname)) return;
    if (!("geolocation" in navigator)) return;

    // Already recorded GPS in this browser session
    try {
      if (sessionStorage.getItem(SESSION_RECORDED_KEY)) return;
    } catch {}

    let cancelled = false;

    const init = async () => {
      // Check if browser already granted GPS permission previously
      try {
        if ("permissions" in navigator && navigator.permissions?.query) {
          const perm = await navigator.permissions.query({
            name: "geolocation" as PermissionName,
          });
          if (cancelled) return;
          if (perm.state === "granted") {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                if (!cancelled) {
                  void sendCoords(pos.coords.latitude, pos.coords.longitude, false);
                }
              },
              () => {},
              { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
            );
            return;
          }
          if (perm.state === "denied") {
            return;
          }
        }
      } catch {
        // Permissions API unsupported (e.g. older Safari) - proceed to prompt check
      }

      // Skip if user previously dismissed in this session or cookie consent banner is still open
      try {
        if (sessionStorage.getItem(PROMPT_DISMISSED_KEY)) return;
      } catch {}

      const revealIfConsented = () => {
        if (cancelled) return;
        if (readConsent()) {
          setVisible(true);
        }
      };

      // Wait until cookie consent banner is answered so two bottom popups never collide
      setTimeout(revealIfConsented, 1800);
      window.addEventListener(CONSENT_EVENT, revealIfConsented);
      return () => {
        window.removeEventListener(CONSENT_EVENT, revealIfConsented);
      };
    };

    let cleanupConsent: (() => void) | undefined;
    void init().then((fn) => {
      if (typeof fn === "function") cleanupConsent = fn;
    });

    return () => {
      cancelled = true;
      cleanupConsent?.();
    };
  }, [pathname]);

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(PROMPT_DISMISSED_KEY, "1");
    } catch {}
  };

  const handleAllow = () => {
    if (!("geolocation" in navigator)) return;
    setLoading(true);
    setErrorText("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void sendCoords(pos.coords.latitude, pos.coords.longitude, true);
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          handleDismiss();
        } else {
          setErrorText("GPS belum merespons. Pastikan lokasi perangkat aktif lalu coba lagi.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Aktifkan lokasi untuk menemukan cabang terdekat"
      className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-md sm:left-6 sm:right-auto sm:mx-0"
    >
      <div className="rounded-2xl border border-[#1769ff]/20 bg-white p-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1769ff]/10 text-[#1769ff]">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              {!result ? (
                <>
                  <p className="text-sm font-bold text-[#1769ff]">
                    Temukan Cabang Terdekat
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#687587]">
                    Izinkan akses lokasi GPS agar kami dapat menampilkan cabang Lunar Eyewear terdekat dari posisimu.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-medium text-[#687587]">
                    Lokasimu:{" "}
                    <strong className="text-[#0b1b35]">
                      {result.city}
                      {result.region && result.region !== "-" ? `, ${result.region}` : ""}
                    </strong>
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#1769ff]">
                    {result.branchName}{" "}
                    <span className="text-xs font-semibold text-[#1769ff]">
                      (±{result.distanceKm.toLocaleString("id-ID")} km)
                    </span>
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup"
            className="rounded-lg p-1 text-[#687587] transition-colors hover:bg-slate-100 hover:text-[#0b1b35]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errorText && (
          <p className="mt-2 text-[11px] font-medium text-red-600">{errorText}</p>
        )}

        {!result ? (
          <div className="mt-3.5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDismiss}
              disabled={loading}
              className="rounded-xl border border-[#dce4ee] bg-white px-3.5 py-2 text-xs font-semibold text-[#687587] transition-colors hover:bg-[#f7f9fc] hover:text-[#0b1b35] disabled:opacity-50"
            >
              Nanti Saja
            </button>
            <button
              type="button"
              onClick={handleAllow}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769ff] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1052d4] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Mendeteksi...</span>
                </>
              ) : (
                <>
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Aktifkan Lokasi</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-3.5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-xl border border-[#dce4ee] bg-white px-3 py-1.5 text-xs font-semibold text-[#687587] hover:bg-[#f7f9fc]"
            >
              Tutup
            </button>
            <a
              href={result.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769ff] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1052d4]"
            >
              <span>Buka Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

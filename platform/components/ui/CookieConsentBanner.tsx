"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { CONSENT_KEY as STORAGE_KEY, CONSENT_EVENT, readConsent } from "@/lib/analytics/consent";
import { usePathname } from "next/navigation";

export default function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);

  const pathname = usePathname();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    setAdmin(location.hostname.startsWith("admin."));
    const show = () => setIsVisible(true);
    const sync = () => setIsVisible(!readConsent());
    const timer = setTimeout(sync, 800);
    window.addEventListener("storage", sync);
    window.addEventListener("isy:preferences", show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("isy:preferences", show);
    };
  }, []);

  function handleConsent(choice: "accepted" | "rejected") {
    const revoke = readConsent() === "accepted" && choice === "rejected";
    try {
      localStorage.setItem(STORAGE_KEY, choice);
      if (choice === "rejected") {
        for (const key of ["isy_vid", "isy_sid", "isy_last_act"]) localStorage.removeItem(key);
      }
    } catch { /* Without storage, tracking remains off. */ }
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setIsVisible(false);
    if (revoke) window.location.reload();
  }

  if (admin || pathname.startsWith("/admin") || pathname.startsWith("/try-on")) return null;
  if (!isVisible) return null;

  return (
    <aside
      aria-label="Pemberitahuan Cookie dan Privasi"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-300 select-none"
    >
      <div className="rounded-3xl border border-black/10 bg-white/95 backdrop-blur-xl p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Privasi Anda
          </h3>
          <span className="flex h-2.5 w-2.5 rounded-full bg-[#1769ff] mt-2 shrink-0 animate-pulse" />
        </div>

        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-5">
          Kami menggunakan cookies untuk meningkatkan pengalaman penelusuran Anda, memproses preferensi kacamata, dan menganalisis traffic situs sesuai{" "}
          <Link
            href="/kebijakan-privasi"
            className="text-[#0d52d6] font-bold underline hover:text-[#1769ff] transition-colors"
          >
            Kebijakan Privasi
          </Link>{" "}
          Lunar Eyewear. Dengan klik &ldquo;Terima Semua&rdquo;, Anda menyetujui penggunaan cookies kami.
        </p>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => handleConsent("rejected")}
            className="w-full rounded-2xl border-2 border-slate-900 bg-white py-3 px-4 text-xs font-black uppercase tracking-wider text-slate-900 transition-all hover:bg-slate-100 active:scale-95 cursor-pointer text-center"
          >
            Tolak Semua
          </button>
          <button
            type="button"
            onClick={() => handleConsent("accepted")}
            className="w-full rounded-2xl border-2 border-[#0b1b35] bg-[#0b1b35] py-3 px-4 text-xs font-black uppercase tracking-wider text-white shadow-md transition-all hover:bg-[#0d52d6] hover:border-[#0d52d6] active:scale-95 cursor-pointer text-center"
          >
            Terima Semua
          </button>
        </div>
      </div>
    </aside>
  );
}

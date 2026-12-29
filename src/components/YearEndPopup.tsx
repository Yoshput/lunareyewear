import { useEffect, useState } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { whatsappUrl } from "../business";

const SESSION_KEY = "lunar_yearend_popup_seen_v1";
const DELAY_MS = 10000;

export default function YearEndPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      // ignore storage restrictions
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore
      }
    }, DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="yearend-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Kejutan Akhir Tahun Lunar Eyewear"
      onClick={() => setOpen(false)}
    >
      <div className="yearend-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="yearend-close"
          onClick={() => setOpen(false)}
          aria-label="Tutup popup kejutan akhir tahun"
        >
          <X size={18} />
        </button>

        <a
          href="/promo/undian-akhir-tahun"
          target="_blank"
          rel="noreferrer"
          className="yearend-poster"
          onClick={() => setOpen(false)}
        >
          <img
            src="/images/promos/undian-akhir-tahun.webp"
            alt="Undian Akhir Tahun Lunar Eyewear - 1 November sampai 31 Desember 2026"
            width="1200"
            height="1500"
            decoding="async"
          />
        </a>

        <div className="yearend-footer">
          <h3>Kejutan Akhir Tahun Lunar</h3>
          <div className="yearend-actions">
            <a
              href="/promo/undian-akhir-tahun"
              target="_blank"
              rel="noreferrer"
              className="button hero-book-cta"
              onClick={() => setOpen(false)}
            >
              <span>Lihat Detail</span>
              <ArrowUpRight size={16} />
            </a>
            <a
              href={whatsappUrl(
                "Halo Lunar Eyewear, saya ingin informasi tentang Undian Akhir Tahun Lunar.",
              )}
              target="_blank"
              rel="noreferrer"
              className="button stroke-cta"
            >
              <span>Chat CS</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

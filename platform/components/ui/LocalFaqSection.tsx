"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { BRANCHES, konsultasiWhatsappUrl, mapsDirectionsUrl } from "@/lib/branches";

interface FaqItem {
  category: string;
  question: string;
  answer: string;
  link?: { label: string; href: string; external?: boolean };
}

export default function LocalFaqSection() {
  const store = BRANCHES[0];
  const [openIndex, setOpenIndex] = useState<number>(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoveringListRef = useRef(false);
  const manualPauseUntilRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    const syncActiveOnScroll = () => {
      rafId = 0;
      if (hoveringListRef.current || Date.now() < manualPauseUntilRef.current) {
        return;
      }
      const vh = window.innerHeight || 800;
      const focusY = vh * 0.44;
      let bestIdx = -1;
      let bestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 90 || rect.top > vh - 90) return;
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      if (bestIdx !== -1) {
        setOpenIndex((prev) => (prev === bestIdx ? prev : bestIdx));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncActiveOnScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const items: FaqItem[] = [
    {
      category: "LOKASI & TOKO",
      question: "Di mana lokasi toko resmi Lunar Eyewear Tegal?",
      answer:
        "Lunar Eyewear berlokasi di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125. Ruangan bersih, terang, ber-AC, dan gratis parkir.",
      link: {
        label: "Buka Google Maps Lunar Tegal",
        href: mapsDirectionsUrl(store),
        external: true,
      },
    },
    {
      category: "PERIKSA MATA",
      question: "Apakah periksa minus dan silinder di Lunar Eyewear Tegal gratis?",
      answer:
        "Ya, tersedia ruangan khusus untuk cek mata minus dan silinder secara gratis. Kamu juga dapat mendaftar Antri Cek Mata langsung lewat website ini.",
      link: {
        label: "Daftar Antri Cek Mata",
        href: "/#booking",
      },
    },
    {
      category: "PENGERJAAN & PENGIRIMAN",
      question: "Apakah kacamata bisa langsung jadi atau dikirim lewat ekspedisi?",
      answer:
        "Untuk lensa standar yang tersedia di toko, kacamata dapat langsung diproses cepat. Bila lokasi rumah jauh, tersedia pengiriman ekspedisi dengan packing rapi dan aman.",
    },
    {
      category: "PEMBAYARAN & JAM BUKA",
      question: "Metode pembayaran apa saja yang diterima dan bagaimana cek jam buka?",
      answer:
        "Mendukung pembayaran Tunai, Transfer, dan QRIS. Untuk konfirmasi jam buka terbaru atau stok frame, hubungi CS WhatsApp +62 852-5868-7315.",
      link: {
        label: "Chat CS WhatsApp",
        href: konsultasiWhatsappUrl(),
        external: true,
      },
    },
  ];

  return (
    <section
      id="faq"
      className="w-full bg-[#f7f9fc] px-4 sm:px-6 md:px-12 lg:px-20 py-16 sm:py-22 border-t border-[#dce4ee]"
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="text-center space-y-2.5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1769ff]">
            FAQ · Lunar Eyewear Tegal
          </span>
          <h2 className="font-inter text-3xl sm:text-4xl font-bold text-[#0b1b35] tracking-tight">
            Pertanyaan Umum Seputar Lunar Eyewear
          </h2>
          <p className="text-xs sm:text-sm text-[#687587] max-w-xl mx-auto">
            Informasi seputar lokasi toko Tegal, periksa mata gratis, koleksi frame, dan pembayaran.
          </p>
        </div>

        <div
          className="space-y-3"
          onMouseEnter={() => {
            hoveringListRef.current = true;
          }}
          onMouseLeave={() => {
            hoveringListRef.current = false;
          }}
        >
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                onMouseEnter={() => {
                  hoveringListRef.current = true;
                  setOpenIndex(idx);
                }}
                className={`rounded-2xl border bg-white transition-all duration-200 ${
                  isOpen
                    ? "border-[#1769ff]/40 shadow-sm"
                    : "border-[#dce4ee] hover:border-[#1769ff]/25"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onFocus={() => setOpenIndex(idx)}
                  onClick={() => {
                    manualPauseUntilRef.current = Date.now() + 1200;
                    setOpenIndex(isOpen ? -1 : idx);
                  }}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer"
                >
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#1769ff] mb-1">
                      {item.category}
                    </span>
                    <span className="font-inter text-sm sm:text-base font-semibold text-[#0b1b35]">
                      {item.question}
                    </span>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                      isOpen
                        ? "bg-[#1769ff] text-white rotate-180"
                        : "bg-[#edf3ff] text-[#1769ff]"
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                <div
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 pb-5 pt-0 space-y-3 text-xs sm:text-sm text-[#687587] leading-relaxed">
                      <p>{item.answer}</p>
                      {item.link && (
                        <a
                          href={item.link.href}
                          tabIndex={isOpen ? 0 : -1}
                          target={item.link.external ? "_blank" : undefined}
                          rel={item.link.external ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#dce4ee] bg-[#f7f9fc] px-3.5 py-1.5 text-xs font-semibold text-[#1769ff] hover:border-[#1769ff] transition-colors"
                        >
                          <span>{item.link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

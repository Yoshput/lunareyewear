"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ZoomIn, MessageCircle, ArrowRight, X } from "lucide-react";
import ProductImageZoomModal from "@/components/katalog/ProductImageZoomModal";
import { KONSULTASI_WA_NUMBER } from "@/lib/branches";

interface FeedItem {
  id: string;
  name: string;
  tag: string;
  thumb: string;
  medium: string;
  zoom: string;
}

const FEED_ROW_1: FeedItem[] = [
  { id: "feed-01", name: "Lunar Square Clip-On", tag: "Everyday Edit", thumb: "/marketplace/frames-clean/frame-01.webp", medium: "/marketplace/frames-clean/frame-01.webp", zoom: "/marketplace/frames-clean/frame-01.webp" },
  { id: "feed-02", name: "Lunar Geometric Metal", tag: "Minimalist", thumb: "/marketplace/frames-clean/frame-03.webp", medium: "/marketplace/frames-clean/frame-03.webp", zoom: "/marketplace/frames-clean/frame-03.webp" },
  { id: "feed-03", name: "Lunar Oval Olive", tag: "Acetate Series", thumb: "/marketplace/frames-clean/frame-04.webp", medium: "/marketplace/frames-clean/frame-04.webp", zoom: "/marketplace/frames-clean/frame-04.webp" },
  { id: "feed-04", name: "Lunar Cat-Eye Smoke", tag: "Cat-Eye", thumb: "/marketplace/frames-clean/frame-05.webp", medium: "/marketplace/frames-clean/frame-05.webp", zoom: "/marketplace/frames-clean/frame-05.webp" },
  { id: "feed-05", name: "Lunar Cat-Eye Classic", tag: "Signature", thumb: "/marketplace/frames-clean/frame-06.webp", medium: "/marketplace/frames-clean/frame-06.webp", zoom: "/marketplace/frames-clean/frame-06.webp" },
  { id: "feed-06", name: "F26 EBC Flexi", tag: "Flexi Series", thumb: "/katalog/Premium Collection/f26-hero.webp", medium: "/katalog/Premium Collection/f26-hero.webp", zoom: "/katalog/Premium Collection/f26-hero.webp" },
];

const FEED_ROW_2: FeedItem[] = [
  { id: "feed-07", name: "Lunar Round Espresso", tag: "Classic Round", thumb: "/marketplace/frames-clean/frame-07.webp", medium: "/marketplace/frames-clean/frame-07.webp", zoom: "/marketplace/frames-clean/frame-07.webp" },
  { id: "feed-08", name: "Lunar Round Rose Gold", tag: "Metal Series", thumb: "/marketplace/frames-clean/frame-08.webp", medium: "/marketplace/frames-clean/frame-08.webp", zoom: "/marketplace/frames-clean/frame-08.webp" },
  { id: "feed-09", name: "Lunar Cat-Eye Soft", tag: "Pastel Edit", thumb: "/marketplace/frames-clean/frame-09.webp", medium: "/marketplace/frames-clean/frame-09.webp", zoom: "/marketplace/frames-clean/frame-09.webp" },
  { id: "feed-10", name: "Lunar Square Bold", tag: "Unisex Square", thumb: "/marketplace/frames-clean/frame-10.webp", medium: "/marketplace/frames-clean/frame-10.webp", zoom: "/marketplace/frames-clean/frame-10.webp" },
  { id: "feed-11", name: "Lunar Round Charcoal", tag: "Clear Frame", thumb: "/marketplace/frames-clean/frame-11.webp", medium: "/marketplace/frames-clean/frame-11.webp", zoom: "/marketplace/frames-clean/frame-11.webp" },
  { id: "feed-12", name: "1048 Memory Steel", tag: "Memory Steel", thumb: "/katalog/Premium Collection/1048-hero.webp", medium: "/katalog/Premium Collection/1048-hero.webp", zoom: "/katalog/Premium Collection/1048-hero.webp" },
];

export default function RunningCatalogFeed() {
  const [activeItem, setActiveItem] = useState<FeedItem | null>(null);
  const [zoomItem, setZoomItem] = useState<FeedItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const getWaUrl = (item: FeedItem) => {
    const msg = `Halo CS Lunar Eyewear, saya tertarik dengan frame "${item.name}" (${item.tag}). Boleh info rekomendasi model dan stoknya di toko Tegal?`;
    return `https://wa.me/${KONSULTASI_WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  };

  // Exactly duplicate lists for mathematically seamless -50% infinite loops
  const row1Items = [...FEED_ROW_1, ...FEED_ROW_1];
  const row2Items = [...FEED_ROW_2, ...FEED_ROW_2];

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#FAF8F3] py-16 sm:py-24 border-y border-[#E3E7DF]"
      style={{ contentVisibility: "auto", containIntrinsicSize: "0 600px" }}
    >
      <style>{`
        @keyframes marquee-scroll-left {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @keyframes marquee-scroll-right {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }

        .marquee-track-left {
          display: flex !important;
          width: max-content !important;
          animation: marquee-scroll-left 34s linear infinite !important;
          animation-play-state: ${isInView ? "running" : "paused"} !important;
          will-change: transform;
          backface-visibility: hidden;
          perspective: 1000px;
        }

        .marquee-track-right {
          display: flex !important;
          width: max-content !important;
          animation: marquee-scroll-right 34s linear infinite !important;
          animation-play-state: ${isInView ? "running" : "paused"} !important;
          will-change: transform;
          backface-visibility: hidden;
          perspective: 1000px;
        }

        .marquee-container:hover .marquee-track-left,
        .marquee-container:hover .marquee-track-right {
          animation-play-state: paused !important;
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mb-10 text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0b1b35]">
          Pilihan Koleksi
        </span>
        <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#183C30] tracking-tight">
          Koleksi Frame Pilihan
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-[#626C65] max-w-2xl mx-auto leading-relaxed">
          Dari siluet minimalis, gaya retro klasik, hingga material titanium ringan untuk kenyamanan setiap hari.
        </p>
      </div>

      {/* Marquee Showcase (2 Rows, Opposite Directions, Smooth Infinite Loop) */}
      <div className="w-full space-y-4 sm:space-y-6 overflow-hidden">
        {/* Row 1: Leftward Infinite Marquee */}
        <div className="marquee-container relative w-full overflow-hidden py-1" style={{ contain: "paint" }}>
          <div className="marquee-track-left flex items-center gap-4 sm:gap-6">
            {row1Items.map((item, idx) => (
              <button
                key={`r1-${idx}`}
                type="button"
                onClick={() => setActiveItem(item)}
                aria-label={`Lihat detail ${item.name}`}
                className="group/card relative h-64 sm:h-72 md:h-80 w-44 sm:w-52 md:w-56 shrink-0 overflow-hidden rounded-2xl border border-[#E3E7DF] bg-white shadow-2xs transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:border-[#0b1b35]/50 select-none cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#0b1b35]"
              >
                <Image
                  src={item.thumb}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 180px, (max-width: 768px) 210px, 240px"
                  className="object-cover transition-transform duration-500 group-hover/card:scale-105"
                  loading="lazy"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                    {item.tag}
                  </span>
                  <span className="text-xs font-bold text-white line-clamp-1">
                    {item.name}
                  </span>
                  <span className="text-[10px] text-white/90 underline mt-0.5">
                    Klik untuk melihat ↗
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Rightward Infinite Marquee */}
        <div className="marquee-container relative w-full overflow-hidden py-1" style={{ contain: "paint" }}>
          <div className="marquee-track-right flex items-center gap-4 sm:gap-6">
            {row2Items.map((item, idx) => (
              <button
                key={`r2-${idx}`}
                type="button"
                onClick={() => setActiveItem(item)}
                aria-label={`Lihat detail ${item.name}`}
                className="group/card relative h-64 sm:h-72 md:h-80 w-44 sm:w-52 md:w-56 shrink-0 overflow-hidden rounded-2xl border border-[#E3E7DF] bg-white shadow-2xs transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:border-[#0b1b35]/50 select-none cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#0b1b35]"
              >
                <Image
                  src={item.thumb}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 180px, (max-width: 768px) 210px, 240px"
                  className="object-cover transition-transform duration-500 group-hover/card:scale-105"
                  loading="lazy"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                    {item.tag}
                  </span>
                  <span className="text-xs font-bold text-white line-clamp-1">
                    {item.name}
                  </span>
                  <span className="text-[10px] text-white/90 underline mt-0.5">
                    Klik untuk melihat ↗
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Navigation CTA */}
      <div className="mt-10 sm:mt-12 text-center">
        <Link
          href="/katalog"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b35] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#0C3527] transition-all hover:scale-102 active:scale-98"
        >
          <span>Jelajahi Semua Frame di Katalog</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Preview Modal ("di klik") */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail ${activeItem.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-200"
        >
          <div className="absolute inset-0" onClick={() => setActiveItem(null)} />

          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl border border-[#E3E7DF] animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E3E7DF] px-5 py-3.5 bg-[#FAF8F3]">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#0b1b35]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0b1b35]">
                  {activeItem.tag}
                </span>
                <h3 className="text-sm font-bold text-[#183C30] truncate">
                  {activeItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Tutup preview"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#626C65] hover:bg-[#E3E7DF] hover:text-[#183C30] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body: Medium Image */}
            <div className="p-4 sm:p-5 space-y-4">
              <div
                onClick={() => {
                  setZoomItem(activeItem);
                  setActiveItem(null);
                }}
                className="relative aspect-[9/14] w-full max-h-[60vh] overflow-hidden rounded-xl bg-[#FAF8F3] border border-[#E3E7DF] cursor-zoom-in group"
                title="Klik untuk Zoom Layar Penuh HD"
              >
                <Image
                  src={activeItem.medium}
                  alt={activeItem.name}
                  fill
                  className="object-contain transition-transform duration-300 group-hover:scale-102"
                  sizes="(max-width: 768px) 100vw, 500px"
                />
                <div className="absolute bottom-3 right-3 rounded-full bg-white/90 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-[#0b1b35] shadow-xs flex items-center gap-1 border border-[#E3E7DF]">
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>Klik Zoom HD</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setZoomItem(activeItem);
                    setActiveItem(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#E3E7DF] bg-[#FAF8F3] py-2.5 px-4 text-xs font-bold text-[#183C30] hover:bg-white hover:border-[#0b1b35] transition-colors"
                >
                  <ZoomIn className="h-3.5 w-3.5 text-[#0b1b35]" />
                  <span>Perbesar Layar Penuh HD</span>
                </button>

                <a
                  href={getWaUrl(activeItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#0b1b35] py-2.5 px-4 text-xs font-bold text-white hover:bg-[#0C3527] transition-colors shadow-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Tanya CS WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen HD Zoom Modal ("di zoom") */}
      {zoomItem && (
        <ProductImageZoomModal
          isOpen={Boolean(zoomItem)}
          onClose={() => setZoomItem(null)}
          title={zoomItem.name}
          images={[{ label: "Tampilan Layar Penuh HD", src: zoomItem.zoom }]}
          initialIndex={0}
        />
      )}
    </section>
  );
}

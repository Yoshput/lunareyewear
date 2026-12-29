"use client";

import { useState } from "react";
import Link from "next/link";
import { ScanFace, ShoppingBag, ChevronDown, ChevronUp } from "lucide-react";
import { PREMIUM_FRAMES, formatCm, type PremiumFrameMeta } from "@/lib/premiumCollection";

const SERIES_FILTERS = ["Semua Series", "EBC Flexi Series", "Memory Steel", "Happy Heart", "Vallotton"] as const;
const SHAPE_FILTERS = ["Semua Bentuk", "Round", "Square", "Rectangle", "Geometric"] as const;

function EditorialFrameCard({ frame }: { frame: PremiumFrameMeta }) {
  const isRight = frame.layoutSide === "right";
  const specs = [
    { label: "LENSA", value: formatCm(frame.dimensions.lensWidth) },
    { label: "FRAME DEPAN", value: formatCm(frame.dimensions.frameWidth) },
    { label: "TINGGI", value: formatCm(frame.dimensions.lensHeight) },
    { label: "JARAK HIDUNG", value: formatCm(frame.dimensions.bridgeWidth) },
    { label: "GAGANG", value: formatCm(frame.dimensions.templeLength) },
  ];

  return (
    <article className="border-t border-[#dce4ee] py-8 first:border-t-0 first:pt-2">
      <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Hero Editorial Photo */}
        <div className={`lg:col-span-7 ${isRight ? "lg:order-2" : "lg:order-1"}`}>
          <div className="overflow-hidden rounded-xl border border-[#dce4ee] bg-[#f4f7fb]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frame.heroImage}
              alt={`${frame.name} - ${frame.series}`}
              loading="lazy"
              className="aspect-[3/2] w-full object-cover"
            />
          </div>
        </div>

        {/* Copy + Detail Inset Photo */}
        <div className={`flex flex-col gap-4 lg:col-span-5 ${isRight ? "lg:order-1" : "lg:order-2"}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6D7169]">
              NO. {String(frame.order).padStart(2, "0")} &bull; {frame.series}
            </span>
            <span className="rounded bg-[#1769ff] px-2.5 py-1 text-xs font-bold tracking-wide text-white tabular-nums">
              {frame.priceLabel}
            </span>
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#dce4ee] bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1769ff]">
                {frame.shape}
              </span>
              <span className="text-[11px] font-medium text-[#687587]">{frame.material}</span>
            </div>
            <h3 className="font-inter text-2xl font-bold tracking-tight text-[#0b1b35] sm:text-3xl">
              {frame.name}
            </h3>
            <p className="mt-1 font-inter text-base font-semibold leading-snug text-[#1e2f4d]">
              {frame.tagline}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#526175] sm:text-sm">
              {frame.description}
            </p>
          </div>

          {/* Side / Flex Detail Inset */}
          <div className="flex items-center gap-3 rounded-xl border border-[#dce4ee] bg-white p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frame.detailImage}
              alt={`Detail ${frame.name}`}
              loading="lazy"
              className="h-20 w-28 shrink-0 rounded-lg object-cover sm:h-24 sm:w-32"
            />
            <p className="border-l-2 border-[#1769ff] pl-3 text-[11px] leading-relaxed text-[#526175]">
              {frame.detailNote}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            {frame.tryOnId && <Link
              href={`/try-on?frame=${frame.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1769ff] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1052d4]"
            >
              <ScanFace className="h-3.5 w-3.5" />
              Coba AR Try-On
            </Link>}
            <Link
              href={`/marketplace/product/${frame.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1769ff] bg-white px-4 py-2.5 text-xs font-bold text-[#1769ff] transition hover:bg-[#edf3ff]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Rp {frame.price.toLocaleString("id-ID")}
            </Link>
          </div>
        </div>
      </div>

      {/* Editorial Specs Strip (matching PDF layout) */}
      <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-[#f4f7fb] border border-[#dce4ee] px-4 py-3 sm:grid-cols-3 lg:grid-cols-6">
        {specs.map((s) => (
          <div key={s.label}>
            <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#687587]">
              {s.label}
            </span>
            <span className="mt-0.5 block text-xs font-bold text-[#0b1b35] tabular-nums">
              {s.value}
            </span>
          </div>
        ))}
        <div>
          <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#687587]">
            PILIHAN WARNA
          </span>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {frame.colors.map((c) => (
              <span key={c.name} className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0b1b35]">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PremiumCatalogShowcase() {
  const [series, setSeries] = useState<(typeof SERIES_FILTERS)[number]>("Semua Series");
  const [shape, setShape] = useState<(typeof SHAPE_FILTERS)[number]>("Semua Bentuk");
  const [expanded, setExpanded] = useState(true);

  const visible = PREMIUM_FRAMES.filter((f) => {
    if (series !== "Semua Series" && f.series !== series) return false;
    if (shape !== "Semua Bentuk" && f.shape !== shape) return false;
    return true;
  });

  return (
    <section
      aria-label="Katalog Frame Premium 2026"
      className="mb-10 overflow-hidden rounded-2xl border border-[#dce4ee] bg-white shadow-xs"
    >
      {/* Editorial Top Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#dce4ee] bg-[#0b1b35] px-5 py-6 text-white sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#93c5fd]">
            Lunar Eyewear &bull; Edition 2026
          </p>
          <h2 className="mt-1 font-inter text-2xl font-bold tracking-tight sm:text-3xl">
            Premium Frame Collection
          </h2>
          <p className="mt-1 max-w-xl text-xs text-[#cbd5e1] sm:text-sm">
            11 frame kurasi (EBC Flexi Series, Memory Steel, Happy Heart, dan Vallotton) lengkap dengan foto tampak depan &amp; samping, ukuran presisi, harga resmi, serta Virtual Try-On.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/marketplace/katalog?sortBy=price_desc"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#0b1b35] transition hover:bg-[#edf3ff]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Beli di Marketplace
          </Link>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/30 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            {expanded ? "Ringkas" : "Tampilkan"}
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-5 py-6 sm:px-8">
          {/* Series & Shape Filter Pills */}
          <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {SERIES_FILTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeries(s)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    series === s
                      ? "bg-[#1769ff] text-white"
                      : "border border-[#dce4ee] bg-white text-[#526175] hover:border-[#1769ff]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SHAPE_FILTERS.map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setShape(sh)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                    shape === sh
                      ? "bg-[#0b1b35] text-white"
                      : "border border-[#dce4ee] bg-[#f4f7fb] text-[#526175] hover:border-[#0b1b35]"
                  }`}
                >
                  {sh}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5B645E]">
              Tidak ada frame pada kombinasi series &amp; bentuk ini.
            </p>
          ) : (
            <div>
              {visible.map((frame) => (
                <EditorialFrameCard key={frame.slug} frame={frame} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

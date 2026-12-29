"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Maximize,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  ScanFace,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { VALUTTON_FRAMES, valuttonPhoto, type ValuttonFrame } from "@/lib/valutton";
import { PREMIUM_FRAMES, findPremiumFrame, type PremiumFrameMeta } from "@/lib/premiumCollection";
import { CS_BRANCHES } from "@/components/ui/ContactCSModal";
import ModelView, { type ValuttonViewHandle } from "./ValuttonModelView";
import FaceTracker, { type FaceTrackerHandle } from "@/components/ar/FaceTracker";

interface StudioItem {
  id: string;
  kind: "glb" | "valutton";
  shape: "Cat-Eye" | "Aviator" | "Round" | "Square" | "Rectangle" | "Geometric";
  labelLight: string;
  thumbnail: string;
  model3DSrc: string;
  fitWidthRatio: number;
  slug?: string;
  valutton?: ValuttonFrame;
  glbSrc?: string;
}

const META_BY_ID = new Map<string, PremiumFrameMeta>(
  PREMIUM_FRAMES.map((m) => [m.valuttonId, m]),
);

const FORGE3D_ITEMS: StudioItem[] = [
  {
    id: "forge-aviator-silver",
    kind: "glb",
    shape: "Aviator",
    labelLight: "Aviator Silver · Forge3D V8",
    thumbnail: "/glasses/aviator-silver.webp",
    model3DSrc: "/glasses/forge3dassets/aviator-silver-v8.glb",
    glbSrc: "/glasses/forge3dassets/aviator-silver-v8.glb",
    fitWidthRatio: 2.02,
  },
  {
    id: "forge-cateye-pastel",
    kind: "glb",
    shape: "Cat-Eye",
    labelLight: "Cat-Eye Pastel · Forge3D V7",
    thumbnail: "/glasses/cateye-pastel-v2.webp",
    model3DSrc: "/glasses/forge3dassets/cateye-pastel-v2.glb",
    glbSrc: "/glasses/forge3dassets/cateye-pastel-v2.glb",
    fitWidthRatio: 1.98,
  },
];

const PREMIUM_ITEMS: StudioItem[] = VALUTTON_FRAMES.map((f) => {
  const meta = META_BY_ID.get(f.id);
  const rawShape = meta?.shape ?? "Square";
  const shape: StudioItem["shape"] =
    rawShape === "Round" || rawShape === "Square" || rawShape === "Rectangle" || rawShape === "Geometric"
      ? rawShape
      : "Square";
  return {
    id: f.id,
    kind: "valutton",
    shape,
    labelLight: meta ? `${meta.name} · ${meta.series}` : f.color,
    thumbnail: valuttonPhoto(f),
    model3DSrc: `valutton:${f.id}`,
    fitWidthRatio: 1.48,
    slug: meta?.slug,
    valutton: f,
  };
});

const ALL_ITEMS: StudioItem[] = [...FORGE3D_ITEMS, ...PREMIUM_ITEMS];

const FILTER_OPTIONS = [
  "Semua",
  "3D GLB",
  "Aviator",
  "Cat-Eye",
  "Round",
  "Square",
  "Rectangle",
  "Geometric",
] as const;

export default function ValuttonCollection({
  initialFrameId,
  onSwitchClassic,
}: {
  initialFrameId?: string | null;
  onSwitchClassic?: () => void;
}) {
  const resolvedInitial = useMemo(() => {
    const matched = findPremiumFrame(initialFrameId);
    if (matched) {
      const f = ALL_ITEMS.find((item) => item.id === matched.valuttonId);
      if (f) return f;
    }
    return ALL_ITEMS[0];
  }, [initialFrameId]);

  const [selected, setSelected] = useState<StudioItem>(resolvedInitial);
  const [selectedFilter, setSelectedFilter] =
    useState<(typeof FILTER_OPTIONS)[number]>("Semua");
  const [mode, setMode] = useState<"ar" | "3d">("ar");
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState(0);
  const [showFit, setShowFit] = useState(false);
  const [failed, setFailed] = useState(false);
  const [detected, setDetected] = useState(false);
  const [notice, setNotice] = useState("");
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">("loading");

  const stageRef = useRef<HTMLDivElement>(null);
  const viewer = useRef<ValuttonViewHandle>(null);
  const tracker = useRef<FaceTrackerHandle>(null);

  useEffect(() => {
    const matched = findPremiumFrame(initialFrameId);
    if (!matched) return;
    const f = ALL_ITEMS.find((item) => item.id === matched.valuttonId);
    if (f && f.id !== selected.id) {
      setModelStatus("loading");
      setSelected(f);
      setSelectedFilter("Semua");
    }
  }, [initialFrameId, selected.id]);

  const filteredItems = useMemo(() => {
    if (selectedFilter === "Semua") return ALL_ITEMS;
    if (selectedFilter === "3D GLB") return ALL_ITEMS.filter((i) => i.kind === "glb");
    return ALL_ITEMS.filter((i) => i.shape === selectedFilter);
  }, [selectedFilter]);

  const reset = () => {
    setScale(1);
    setOffset(0);
    viewer.current?.reset();
  };

  const choose = (item: StudioItem) => {
    if (selected.id === item.id) return;
    setModelStatus("loading");
    setSelected(item);
    setNotice("");
  };

  const capture = () => {
    const image = tracker.current?.captureFrame();
    if (!image) {
      setNotice("Arahkan wajah ke kamera sampai frame terdeteksi.");
      return;
    }
    setCapturedUrl(image);
  };

  const downloadCaptured = () => {
    if (!capturedUrl) return;
    const link = document.createElement("a");
    link.href = capturedUrl;
    link.download = `lunar-${selected.shape.toLowerCase()}-tryon.jpg`;
    link.click();
    setNotice("Foto berhasil disimpan.");
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (stageRef.current?.requestFullscreen) await stageRef.current.requestFullscreen();
      else setNotice("Layar penuh tidak tersedia di browser ini.");
    } catch {
      setNotice("Layar penuh tidak tersedia di browser ini.");
    }
  };

  const live = mode === "ar";
  const statusLabel =
    modelStatus === "error"
      ? "Frame gagal dimuat"
      : modelStatus === "loading"
        ? "Memuat 3D…"
        : detected
          ? "Siap difoto"
          : "Arahkan wajah";

  const waHref = `https://wa.me/${CS_BRANCHES[0].phoneWa}?text=${encodeURIComponent(
    `Halo Lunar Eyewear, saya baru mencoba frame ${selected.shape} (${selected.labelLight}) di Virtual Try-On 3D. Boleh info ketersediaannya?`,
  )}`;

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 h-screen h-[100dvh] w-full overflow-hidden bg-[#0b1b35] select-none"
    >
      {/* FULL-SCREEN LIVE CAMERA OR INTERACTIVE 3D MODEL */}
      <div
        className={`absolute inset-0 ${
          live ? "bg-[#0b1b35]" : "bg-[radial-gradient(ellipse_at_center,#1e3a6b_0%,#0b1b35_72%)]"
        }`}
      >
        {live ? (
          <FaceTracker
            ref={tracker}
            glassesSrc=""
            model3DSrc={selected.model3DSrc}
            onModelStatus={setModelStatus}
            renderMode="3d"
            fitWidthRatio={selected.fitWidthRatio}
            ipdScaleRef={1}
            numFaces={1}
            beautyMode={false}
            scanIntro={false}
            showFaceGuide={false}
            manualScale={scale}
            manualOffsetY={offset}
            onCameraFailure={setFailed}
            onFaceCountChange={(n) => setDetected(n > 0)}
            className="h-full w-full object-cover"
          />
        ) : (
          <ModelView
            ref={viewer}
            frame={selected.valutton}
            glbSrc={selected.glbSrc}
            title={`${selected.shape} - ${selected.labelLight}`}
          />
        )}
      </div>

      {/* Subtle glass legibility scrims (top & bottom edges only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#061020]/65 to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-[#061020]/85 via-[#061020]/55 to-transparent z-10"
      />

      {/* FLOATING MINIMAL TOP GLASS BAR */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] sm:px-5">
        <a
          href="/"
          aria-label="Kembali ke Beranda"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-[#0b1b35]/55 px-3 text-xs font-semibold text-white backdrop-blur-xl transition hover:bg-[#0b1b35]/80 active:scale-95 sm:px-3.5"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span className="hidden sm:inline">Beranda</span>
        </a>

        {/* Mode Pill: AR Camera vs Interactive 360° 3D */}
        <div className="inline-flex shrink-0 rounded-full border border-white/25 bg-[#0b1b35]/55 p-1 backdrop-blur-xl">
          <button
            type="button"
            aria-pressed={mode === "ar"}
            onClick={() => {
              if (mode === "ar") return;
              setMode("ar");
              setDetected(false);
              setFailed(false);
              setModelStatus("loading");
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
              mode === "ar" ? "bg-white text-[#0b1b35] shadow-sm" : "text-white/90 hover:text-white"
            }`}
          >
            <ScanFace size={14} />
            <span className="sm:hidden">AR</span>
            <span className="hidden sm:inline">Kamera AR</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === "3d"}
            onClick={() => {
              if (mode === "3d") return;
              setMode("3d");
              setShowFit(false);
              setModelStatus("loading");
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
              mode === "3d" ? "bg-white text-[#0b1b35] shadow-sm" : "text-white/90 hover:text-white"
            }`}
          >
            <Box size={14} />
            <span className="sm:hidden">3D</span>
            <span className="hidden sm:inline">Model 3D</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onSwitchClassic && (
            <button
              type="button"
              onClick={onSwitchClassic}
              className="hidden sm:inline-flex h-10 items-center rounded-full border border-white/25 bg-[#0b1b35]/45 px-3.5 text-[11px] font-semibold text-white backdrop-blur-xl transition hover:bg-[#0b1b35]/70 cursor-pointer"
            >
              Koleksi Klasik
            </button>
          )}
          <button
            type="button"
            aria-label="Layar penuh"
            onClick={toggleFullscreen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/45 text-white backdrop-blur-xl transition hover:bg-[#0b1b35]/70 cursor-pointer"
          >
            <Maximize size={15} />
          </button>
        </div>
      </header>

      {/* FLOATING FIT POPOVER (Only visible when "Atur" is tapped) */}
      {live && showFit && (
        <div className="absolute bottom-[232px] left-1/2 z-40 flex w-[min(340px,92vw)] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border border-white/25 bg-[#0b1b35]/75 px-3.5 py-2.5 text-xs font-medium text-white backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Perkecil frame"
              onClick={() => setScale((v) => Math.max(0.7, +(v - 0.03).toFixed(2)))}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 cursor-pointer"
            >
              <Minus size={14} />
            </button>
            <span className="min-w-[40px] text-center tabular-nums">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              aria-label="Perbesar frame"
              onClick={() => setScale((v) => Math.min(1.4, +(v + 0.03).toFixed(2)))}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Naikkan frame"
              onClick={() => setOffset((v) => Math.min(50, v + 3))}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 cursor-pointer"
            >
              <ChevronUp size={14} />
            </button>
            <span className="min-w-[26px] text-center tabular-nums">{offset}</span>
            <button
              type="button"
              aria-label="Turunkan frame"
              onClick={() => setOffset((v) => Math.max(-50, v - 3))}
              className="rounded-lg bg-white/15 p-2 hover:bg-white/25 cursor-pointer"
            >
              <ChevronDown size={14} />
            </button>
          </div>
          <button
            type="button"
            aria-label="Reset ukuran dan posisi"
            onClick={reset}
            className="rounded-lg bg-white/15 p-2 hover:bg-white/25 cursor-pointer"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      )}

      {/* TRANSPARENT FROSTED BOTTOM CAMERA DOCK (NO PAGE SCROLL) */}
      <div className="absolute inset-x-0 bottom-0 z-30 px-3 pb-[max(14px,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto max-w-4xl space-y-2.5">
          {/* Row 1: Active Frame (Bold shape + Light model) + Status + Filter Pills */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-2.5 text-white drop-shadow-sm">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <strong className="text-base font-bold tracking-tight sm:text-lg">
                    {selected.shape}
                  </strong>
                  {selected.kind === "glb" && (
                    <span className="rounded-full bg-[#1769ff] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      3D
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] font-light text-white/80">
                  {selected.labelLight}
                </p>
              </div>
              {live && !failed && (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-[#0b1b35]/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md sm:ml-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      modelStatus === "ready" && detected ? "bg-emerald-400" : "bg-amber-300"
                    }`}
                  />
                  <span>{statusLabel}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {FILTER_OPTIONS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelectedFilter(f)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md transition cursor-pointer ${
                    selectedFilter === f
                      ? "bg-white text-[#0b1b35] shadow-sm"
                      : "border border-white/25 bg-[#0b1b35]/40 text-white/90 hover:bg-[#0b1b35]/65"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Transparent Horizontal Scroll Frame Strip (Zero Price Labels) */}
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filteredItems.map((item) => {
              const isSelected = selected.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => choose(item)}
                  className={`relative flex w-[112px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border p-1.5 text-left backdrop-blur-xl transition active:scale-95 cursor-pointer sm:w-[126px] ${
                    isSelected
                      ? "border-white bg-white/95 shadow-lg ring-2 ring-[#1769ff]"
                      : "border-white/25 bg-white/15 hover:bg-white/25"
                  }`}
                >
                  <div className="relative h-12 w-full overflow-hidden rounded-xl bg-white/95 p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail}
                      alt={`${item.shape} - ${item.labelLight}`}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                    {item.kind === "glb" && (
                      <span className="absolute left-1 top-1 rounded bg-[#0b1b35]/90 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-white">
                        3D
                      </span>
                    )}
                    {isSelected && (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1769ff] text-white">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 px-1">
                    <span
                      className={`block truncate text-[11px] font-bold leading-tight ${
                        isSelected ? "text-[#0b1b35]" : "text-white"
                      }`}
                    >
                      {item.shape}
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-[9px] font-light ${
                        isSelected ? "text-[#4f5d6e]" : "text-white/80"
                      }`}
                    >
                      {item.labelLight}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Row 3: Minimal Bottom Camera Controls */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              {live ? (
                <button
                  type="button"
                  onClick={() => setShowFit((v) => !v)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold backdrop-blur-xl transition cursor-pointer ${
                    showFit
                      ? "border-[#1769ff] bg-[#1769ff] text-white"
                      : "border-white/25 bg-[#0b1b35]/50 text-white hover:bg-[#0b1b35]/75"
                  }`}
                >
                  <SlidersHorizontal size={14} />
                  <span>Atur</span>
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Perkecil 3D"
                    onClick={() => viewer.current?.zoom(1.15)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/50 text-white backdrop-blur-xl cursor-pointer"
                  >
                    <Minus size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Perbesar 3D"
                    onClick={() => viewer.current?.zoom(0.85)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/50 text-white backdrop-blur-xl cursor-pointer"
                  >
                    <Plus size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Putar 3D"
                    onClick={() => viewer.current?.rotate()}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/50 text-white backdrop-blur-xl cursor-pointer"
                  >
                    <RotateCw size={15} />
                  </button>
                </div>
              )}
              {onSwitchClassic && (
                <button
                  type="button"
                  onClick={onSwitchClassic}
                  className="inline-flex sm:hidden h-10 items-center rounded-full border border-white/25 bg-[#0b1b35]/50 px-3 text-[11px] font-semibold text-white backdrop-blur-xl cursor-pointer"
                >
                  Klasik
                </button>
              )}
            </div>

            {live && (
              <button
                type="button"
                aria-label="Ambil dan simpan foto"
                disabled={failed || modelStatus !== "ready"}
                onClick={capture}
                className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white/90 bg-[#1769ff] text-white shadow-xl transition hover:scale-105 active:scale-95 disabled:opacity-45 cursor-pointer"
              >
                <Camera size={22} />
              </button>
            )}

            <div className="flex items-center gap-1.5">
              {selected.slug && (
                <Link
                  href={`/marketplace/product/${selected.slug}`}
                  aria-label="Lihat produk"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/50 text-white backdrop-blur-xl transition hover:bg-[#0b1b35]/75"
                >
                  <ShoppingBag size={16} />
                </Link>
              )}
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-[#1769ff]/90 px-3.5 text-xs font-semibold text-white backdrop-blur-xl transition hover:bg-[#0d52d6]"
              >
                <MessageCircle size={14} />
                <span className="hidden sm:inline">Tanya Stok</span>
              </a>
            </div>
          </div>

          {notice && (
            <p role="status" className="text-center text-[11px] font-medium text-white/90">
              {notice}
            </p>
          )}
        </div>
      </div>

      {/* CLEAN PHOTO PREVIEW MODAL */}
      {capturedUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hasil foto Virtual Try-On"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setCapturedUrl(null)}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#dce4ee] px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-[#0b1b35]">{selected.shape}</h3>
                <p className="text-[11px] font-light text-[#4f5d6e]">{selected.labelLight}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setCapturedUrl(null)}
                className="rounded-full bg-[#f4f7fb] p-2 text-[#0b1b35] hover:bg-[#dce4ee] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center bg-[#0b1b35] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={capturedUrl}
                alt="Hasil Virtual Try-On Lunar Eyewear"
                className="max-h-[55dvh] w-auto rounded-2xl object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 p-3.5">
              <button
                type="button"
                onClick={downloadCaptured}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0b1b35] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1769ff] cursor-pointer"
              >
                <Download size={14} />
                <span>Simpan Foto</span>
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#c2410c] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9a3412]"
              >
                <MessageCircle size={14} />
                <span>Tanya Stok</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

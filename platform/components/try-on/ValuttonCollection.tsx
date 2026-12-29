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
import manifestRaw from "@/public/glasses/manifest.json";
import { getFrameCalibration } from "@/lib/tryOnCalibration";
import { trackTryOn, trackArStage } from "@/lib/telemetry";
import ModelView, { type ValuttonViewHandle } from "./ValuttonModelView";
import FaceTracker, { type FaceTrackerHandle } from "@/components/ar/FaceTracker";

interface GlassesManifestEntry {
  id: string;
  name: string;
  file: string;
  fitWidthRatio: number;
  ipdScaleRef?: number;
  style: string;
  isRealPhoto?: boolean;
}

type FrameShapeLabel =
  | "Aviator"
  | "Cat-Eye"
  | "Round"
  | "Square"
  | "Rectangle"
  | "Geometric"
  | "Hexagonal"
  | "Browline"
  | "Oval"
  | "Semi-Square"
  | "Sunglasses";

interface StudioItem {
  id: string;
  kind: "glb" | "valutton" | "classic";
  shape: FrameShapeLabel;
  labelLight: string;
  thumbnail: string;
  model3DSrc?: string;
  glassesSrc?: string;
  glbSrc?: string;
  fitWidthRatio: number;
  ipdScaleRef: number;
  offsetX: number;
  offsetY: number;
  slug?: string;
  valutton?: ValuttonFrame;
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
    ipdScaleRef: 1,
    offsetX: 0,
    offsetY: 0,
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
    ipdScaleRef: 1,
    offsetX: 0,
    offsetY: 0,
  },
];

const PREMIUM_ITEMS: StudioItem[] = VALUTTON_FRAMES.map((f) => {
  const meta = META_BY_ID.get(f.id);
  const rawShape = meta?.shape ?? "Square";
  const shape: FrameShapeLabel =
    rawShape === "Round" ||
    rawShape === "Square" ||
    rawShape === "Rectangle" ||
    rawShape === "Geometric"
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
    ipdScaleRef: 1,
    offsetX: 0,
    offsetY: 0,
    slug: meta?.slug,
    valutton: f,
  };
});

function normalizeClassicShape(rawStyle: string): FrameShapeLabel {
  const s = (rawStyle || "").toLowerCase();
  if (s.includes("cat-eye")) return "Cat-Eye";
  if (s.includes("hexagonal")) return "Hexagonal";
  if (s.includes("browline")) return "Browline";
  if (s.includes("semi-square")) return "Semi-Square";
  if (s.includes("square")) return "Square";
  if (s.includes("oval")) return "Oval";
  if (s.includes("aviator")) return "Aviator";
  if (s.includes("sunglasses")) return "Sunglasses";
  return "Round";
}

const CLASSIC_ITEMS: StudioItem[] = (manifestRaw as GlassesManifestEntry[])
  .filter((g) => g.isRealPhoto === true && g.id !== "none" && Boolean(g.file))
  .map((g) => {
    const cal = getFrameCalibration(g.id);
    const cleanName = g.name.replace(/\s+Real$/i, "").trim();
    const src = `/glasses/${g.file}?v=5`;
    return {
      id: g.id,
      kind: "classic" as const,
      shape: normalizeClassicShape(g.style),
      labelLight: cleanName,
      thumbnail: src,
      glassesSrc: src,
      fitWidthRatio: (g.fitWidthRatio || 1.48) * cal.scaleMultiplier,
      ipdScaleRef: g.ipdScaleRef ?? 1.02,
      offsetX: cal.offsetX || 0,
      offsetY: cal.offsetY || 0,
    };
  });

const ALL_ITEMS: StudioItem[] = [...FORGE3D_ITEMS, ...PREMIUM_ITEMS, ...CLASSIC_ITEMS];

const FILTER_OPTIONS = [
  "Semua",
  "Model 3D",
  "Koleksi Lainnya",
  "Aviator",
  "Cat-Eye",
  "Round",
  "Square",
  "Rectangle",
  "Geometric",
  "Hexagonal",
  "Oval",
  "Browline",
  "Sunglasses",
] as const;

type FilterOption = (typeof FILTER_OPTIONS)[number];

export default function ValuttonCollection({
  initialFrameId,
}: {
  initialFrameId?: string | null;
}) {
  const resolveByParam = (param?: string | null): StudioItem | null => {
    if (!param) return null;
    const matchedPremium = findPremiumFrame(param);
    if (matchedPremium) {
      return ALL_ITEMS.find((item) => item.id === matchedPremium.valuttonId) ?? null;
    }
    return ALL_ITEMS.find((item) => item.id === param) ?? null;
  };

  const resolvedInitial = useMemo(
    () => resolveByParam(initialFrameId) ?? ALL_ITEMS[0],
    [initialFrameId],
  );

  const [selected, setSelected] = useState<StudioItem>(resolvedInitial);
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>(() =>
    resolvedInitial.kind === "classic" ? "Koleksi Lainnya" : "Semua",
  );
  const [mode, setMode] = useState<"ar" | "3d">("ar");
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState(0);
  const [showFit, setShowFit] = useState(false);
  const [failed, setFailed] = useState(false);
  const [detected, setDetected] = useState(false);
  const [notice, setNotice] = useState("");
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">(
    resolvedInitial.kind === "classic" ? "ready" : "loading",
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const viewer = useRef<ValuttonViewHandle>(null);
  const tracker = useRef<FaceTrackerHandle>(null);

  useEffect(() => {
    stripRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }, [selectedFilter]);

  useEffect(() => {
    const matched = resolveByParam(initialFrameId);
    if (!matched || matched.id === selected.id) return;
    setSelected(matched);
    setSelectedFilter(matched.kind === "classic" ? "Koleksi Lainnya" : "Semua");
    setModelStatus(matched.kind === "classic" ? "ready" : "loading");
    if (matched.kind === "classic" && mode === "3d") setMode("ar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFrameId]);

  const filteredItems = useMemo(() => {
    if (selectedFilter === "Semua") return ALL_ITEMS;
    if (selectedFilter === "Model 3D") {
      return ALL_ITEMS.filter((i) => i.kind === "glb" || i.kind === "valutton");
    }
    if (selectedFilter === "Koleksi Lainnya") {
      return ALL_ITEMS.filter((i) => i.kind === "classic");
    }
    return ALL_ITEMS.filter((i) => i.shape === selectedFilter);
  }, [selectedFilter]);

  const isClassic = selected.kind === "classic";
  const live = mode === "ar";

  const choose = (item: StudioItem) => {
    if (selected.id === item.id) return;
    setSelected(item);
    setNotice("");
    trackTryOn(item.id, `${item.shape} - ${item.labelLight}`);

    if (item.kind === "classic") {
      setModelStatus("ready");
      if (mode === "3d") {
        setMode("ar");
        setNotice("Frame ini memakai foto 2D AR. Pilih badge 3D untuk putar 360°.");
      }
    } else {
      setModelStatus("loading");
    }
  };

  const handleFilterClick = (filter: FilterOption) => {
    setSelectedFilter(filter);
    setNotice("");

    if (filter === "Model 3D" && selected.kind === "classic") {
      const first3D = FORGE3D_ITEMS[0];
      setSelected(first3D);
      setModelStatus("loading");
    } else if (filter === "Koleksi Lainnya" && selected.kind !== "classic") {
      const firstClassic = CLASSIC_ITEMS[0];
      if (firstClassic) {
        setSelected(firstClassic);
        setModelStatus("ready");
        if (mode === "3d") setMode("ar");
      }
    }
  };

  const switchToMode = (nextMode: "ar" | "3d") => {
    if (nextMode === "3d") {
      setShowFit(false);
      if (selected.kind === "classic") {
        const flagship = FORGE3D_ITEMS[0];
        setSelected(flagship);
        setSelectedFilter("Model 3D");
        setModelStatus("loading");
        setMode("3d");
        setNotice("Menampilkan model 3D Aviator Silver · Forge3D V8.");
        return;
      }
      if (mode === "3d") return;
      setMode("3d");
      return;
    }

    if (mode === "ar") return;
    setMode("ar");
    setDetected(false);
    setFailed(false);
    setModelStatus(selected.kind === "classic" ? "ready" : "loading");
    setNotice("");
  };

  const reset = () => {
    setScale(1);
    setOffset(0);
    viewer.current?.reset();
  };

  const capture = () => {
    const image = tracker.current?.captureFrame();
    if (!image) {
      setNotice("Arahkan wajah ke kamera sampai frame terdeteksi.");
      return;
    }
    trackArStage("completed", { frameId: selected.id, frameName: selected.labelLight });
    setCapturedUrl(image);
  };

  const downloadCaptured = () => {
    if (!capturedUrl) return;
    const link = document.createElement("a");
    link.href = capturedUrl;
    link.download = `lunar-${selected.id}-tryon.jpg`;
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

  const statusLabel =
    modelStatus === "error"
      ? "Frame gagal dimuat"
      : modelStatus === "loading"
        ? "Memuat 3D…"
        : detected
          ? "Siap difoto"
          : "Arahkan wajah";

  const waHref = `https://wa.me/${CS_BRANCHES[0].phoneWa}?text=${encodeURIComponent(
    `Halo Lunar Eyewear, saya baru mencoba frame ${selected.shape} (${selected.labelLight}) di Virtual Try-On. Boleh info ketersediaannya?`,
  )}`;

  const activeBadge =
    selected.kind === "glb"
      ? { text: "3D GLB", cls: "bg-[#1769ff] text-white" }
      : selected.kind === "valutton"
        ? { text: "3D", cls: "bg-white/20 text-white border border-white/25" }
        : { text: "2D AR", cls: "bg-white/15 text-white/90 border border-white/20" };

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 h-screen h-[100dvh] w-full overflow-hidden bg-[#0b1b35] select-none"
    >
      {/* FULL-SCREEN LIVE CAMERA OR INTERACTIVE 360° 3D MODEL */}
      <div
        className={`absolute inset-0 ${
          live ? "bg-[#0b1b35]" : "bg-[radial-gradient(ellipse_at_center,#1e3a6b_0%,#0b1b35_72%)]"
        }`}
      >
        {live ? (
          <FaceTracker
            ref={tracker}
            glassesSrc={isClassic ? selected.glassesSrc ?? "" : ""}
            model3DSrc={isClassic ? undefined : selected.model3DSrc}
            onModelStatus={isClassic ? undefined : setModelStatus}
            renderMode={isClassic ? "2d" : "3d"}
            fitWidthRatio={selected.fitWidthRatio}
            ipdScaleRef={selected.ipdScaleRef}
            numFaces={1}
            beautyMode={false}
            scanIntro={false}
            showFaceGuide={false}
            manualScale={scale}
            manualOffsetX={selected.offsetX}
            manualOffsetY={offset + selected.offsetY}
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
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#061020]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-80 bg-gradient-to-t from-[#061020]/90 via-[#061020]/58 to-transparent"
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
            onClick={() => switchToMode("ar")}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
              mode === "ar" ? "bg-white text-[#0b1b35] shadow-sm" : "text-white/90 hover:text-white"
            }`}
          >
            <ScanFace size={14} />
            <span>Kamera AR</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === "3d"}
            onClick={() => switchToMode("3d")}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
              mode === "3d" ? "bg-white text-[#0b1b35] shadow-sm" : "text-white/90 hover:text-white"
            }`}
          >
            <Box size={14} />
            <span>Model 3D</span>
          </button>
        </div>

        <button
          type="button"
          aria-label="Layar penuh"
          onClick={toggleFullscreen}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/55 text-white backdrop-blur-xl transition hover:bg-[#0b1b35]/80"
        >
          <Maximize size={15} />
        </button>
      </header>

      {/* FLOATING FIT POPOVER (Only visible when "Atur" is tapped) */}
      {live && showFit && (
        <div className="absolute bottom-[236px] left-1/2 z-40 flex w-[min(340px,92vw)] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border border-white/25 bg-[#0b1b35]/80 px-3.5 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Perkecil frame"
              onClick={() => setScale((v) => Math.max(0.7, +(v - 0.03).toFixed(2)))}
              className="cursor-pointer rounded-lg bg-white/15 p-2 hover:bg-white/25"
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
              className="cursor-pointer rounded-lg bg-white/15 p-2 hover:bg-white/25"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Naikkan frame"
              onClick={() => setOffset((v) => Math.min(50, v + 3))}
              className="cursor-pointer rounded-lg bg-white/15 p-2 hover:bg-white/25"
            >
              <ChevronUp size={14} />
            </button>
            <span className="min-w-[26px] text-center tabular-nums">{offset}</span>
            <button
              type="button"
              aria-label="Turunkan frame"
              onClick={() => setOffset((v) => Math.max(-50, v - 3))}
              className="cursor-pointer rounded-lg bg-white/15 p-2 hover:bg-white/25"
            >
              <ChevronDown size={14} />
            </button>
          </div>
          <button
            type="button"
            aria-label="Reset ukuran dan posisi"
            onClick={reset}
            className="cursor-pointer rounded-lg bg-white/15 p-2 hover:bg-white/25"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      )}

      {/* TRANSPARENT FROSTED BOTTOM CAMERA DOCK (NO PAGE SCROLL) */}
      <div className="absolute inset-x-0 bottom-0 z-30 px-3 pb-[max(14px,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto max-w-5xl space-y-2">
          {/* Row 1: Active Frame (Bold shape + Light model) + Status */}
          <div className="flex items-center justify-between gap-2 text-white drop-shadow-sm">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <strong className="text-base font-bold tracking-tight sm:text-lg">
                  {selected.shape}
                </strong>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${activeBadge.cls}`}
                >
                  {activeBadge.text}
                </span>
              </div>
              <p className="max-w-[75vw] truncate text-[11px] font-light text-white/85">
                {selected.labelLight}
              </p>
            </div>
            {live && !failed && (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-[#0b1b35]/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    modelStatus === "ready" && detected ? "bg-[#38bdf8]" : "bg-amber-300"
                  }`}
                />
                <span>{statusLabel}</span>
              </span>
            )}
          </div>

          {/* Row 2: Dedicated Filter Pills Strip (Unclipped) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => handleFilterClick(f)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md transition ${
                  selectedFilter === f
                    ? "bg-white text-[#0b1b35] shadow-sm"
                    : "border border-white/25 bg-[#0b1b35]/45 text-white/90 hover:bg-[#0b1b35]/70"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Row 3: Transparent Horizontal Scroll Frame Strip (Zero Price Labels) */}
          <div
            ref={stripRef}
            className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filteredItems.map((item) => {
              const isSelected = selected.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => choose(item)}
                  className={`relative flex w-[112px] shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-2xl border p-1.5 text-left backdrop-blur-xl transition active:scale-95 sm:w-[126px] ${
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
                    {item.kind !== "classic" ? (
                      <span
                        className={`absolute left-1 top-1 rounded px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-white ${
                          item.kind === "glb" ? "bg-[#1769ff]" : "bg-[#0b1b35]/85"
                        }`}
                      >
                        3D
                      </span>
                    ) : (
                      <span className="absolute left-1 top-1 rounded bg-[#4f5d6e]/85 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-white">
                        2D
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
                  className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold backdrop-blur-xl transition ${
                    showFit
                      ? "border-[#1769ff] bg-[#1769ff] text-white"
                      : "border-white/25 bg-[#0b1b35]/55 text-white hover:bg-[#0b1b35]/80"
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
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/55 text-white backdrop-blur-xl"
                  >
                    <Minus size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Perbesar 3D"
                    onClick={() => viewer.current?.zoom(0.85)}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/55 text-white backdrop-blur-xl"
                  >
                    <Plus size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Putar 3D"
                    onClick={() => viewer.current?.rotate()}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/55 text-white backdrop-blur-xl"
                  >
                    <RotateCw size={15} />
                  </button>
                </div>
              )}
            </div>

            {live && (
              <button
                type="button"
                aria-label="Ambil dan simpan foto"
                disabled={failed || modelStatus !== "ready"}
                onClick={capture}
                className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-4 border-white/90 bg-[#1769ff] text-white shadow-xl transition hover:scale-105 active:scale-95 disabled:opacity-45"
              >
                <Camera size={22} />
              </button>
            )}

            <div className="flex items-center gap-1.5">
              {selected.slug && (
                <Link
                  href={`/marketplace/product/${selected.slug}`}
                  aria-label="Lihat produk"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0b1b35]/55 text-white backdrop-blur-xl transition hover:bg-[#0b1b35]/80"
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
                className="cursor-pointer rounded-full bg-[#f4f7fb] p-2 text-[#0b1b35] hover:bg-[#dce4ee]"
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
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0b1b35] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1769ff]"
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

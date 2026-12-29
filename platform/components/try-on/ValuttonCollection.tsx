"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Box, Camera, Check, ChevronDown, ChevronUp, Maximize, Minus, Plus, RotateCcw, RotateCw, ScanFace, ShoppingBag } from "lucide-react";
import { VALUTTON_FRAMES, valuttonPhoto, type ValuttonFrame } from "@/lib/valutton";
import { PREMIUM_FRAMES, findPremiumFrame, type PremiumFrameMeta } from "@/lib/premiumCollection";
import ModelView, { type ValuttonViewHandle } from "./ValuttonModelView";
import FaceTracker, { type FaceTrackerHandle } from "@/components/ar/FaceTracker";

const SHAPE_OPTIONS = ["Semua", "Round", "Square", "Rectangle", "Geometric"] as const;

const META_BY_ID = new Map<string, PremiumFrameMeta>(
  PREMIUM_FRAMES.map((m) => [m.valuttonId, m]),
);

function ProductPhoto({ frame, meta }: { frame: ValuttonFrame; meta?: PremiumFrameMeta }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-white p-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={valuttonPhoto(frame)}
        alt={`${meta?.name ?? frame.name} - ${frame.color}`}
        loading="lazy"
        className="h-full w-full object-contain object-center"
      />
    </div>
  );
}

export default function ValuttonCollection({ initialFrameId }: { initialFrameId?: string | null }) {
  const resolvedInitial = useMemo(() => {
    const matched = findPremiumFrame(initialFrameId);
    if (matched) {
      const f = VALUTTON_FRAMES.find((item) => item.id === matched.valuttonId);
      if (f) return f;
    }
    return VALUTTON_FRAMES[0];
  }, [initialFrameId]);

  const [selected, setSelected] = useState<ValuttonFrame>(resolvedInitial);
  const [selectedShape, setSelectedShape] = useState<(typeof SHAPE_OPTIONS)[number]>("Semua");
  const [mode, setMode] = useState<"3d" | "ar">("ar");
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState(0);
  const [failed, setFailed] = useState(false);
  const [detected, setDetected] = useState(false);
  const [notice, setNotice] = useState("");
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">("loading");
  const fullscreenContent = useRef<HTMLDivElement>(null);
  const viewer = useRef<ValuttonViewHandle>(null);
  const tracker = useRef<FaceTrackerHandle>(null);

  useEffect(() => {
    const matched = findPremiumFrame(initialFrameId);
    if (!matched) return;
    const f = VALUTTON_FRAMES.find((item) => item.id === matched.valuttonId);
    if (f && f.id !== selected.id) {
      setModelStatus("loading");
      setSelected(f);
      setSelectedShape("Semua");
    }
  }, [initialFrameId, selected.id]);

  const filteredFrames = useMemo(() => {
    if (selectedShape === "Semua") return VALUTTON_FRAMES;
    return VALUTTON_FRAMES.filter((f) => META_BY_ID.get(f.id)?.shape === selectedShape);
  }, [selectedShape]);

  const activeMeta = META_BY_ID.get(selected.id);

  const reset = () => { setScale(1); setOffset(0); viewer.current?.reset(); };
  const choose = (frame: ValuttonFrame) => {
    if (selected === frame) return;
    setModelStatus("loading");
    setSelected(frame);
    setNotice("");
  };
  const capture = () => {
    const image = tracker.current?.captureFrame();
    if (!image) { setNotice("Kamera belum siap. Coba lagi setelah wajah terlihat."); return; }
    const link = document.createElement("a");
    link.href = image;
    link.download = `${(activeMeta?.name ?? selected.name).replaceAll(" ", "-")}-try-on.jpg`;
    link.click();
    setNotice("Foto berhasil disimpan.");
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (fullscreenContent.current?.requestFullscreen) await fullscreenContent.current.requestFullscreen();
      else setNotice("Layar penuh tidak tersedia di browser ini.");
    } catch { setNotice("Layar penuh tidak tersedia di browser ini."); }
  };
  const live = mode === "ar";
  const status = modelStatus === "error" ? "Frame gagal dimuat. Coba model lain." :
    modelStatus === "loading" ? "Memuat frame…" : detected ? "Wajah terdeteksi" : "Posisikan wajah di tengah";

  return (
    <section aria-label="Frame Premium 2026" className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="min-w-0 overflow-hidden rounded-2xl border border-[#dce5de] bg-white lg:sticky lg:top-20 lg:col-span-7">
        <div ref={fullscreenContent} className={`relative aspect-[4/3] overflow-hidden max-sm:aspect-square [&:fullscreen]:h-dvh ${live ? "bg-[#f4f6f3]" : "bg-white"}`}>
          {live ? <FaceTracker ref={tracker} glassesSrc="" model3DSrc={`valutton:${selected.id}`}
            onModelStatus={setModelStatus} renderMode="3d" fitWidthRatio={1.48} ipdScaleRef={1}
            numFaces={1} beautyMode={false} scanIntro={false} showFaceGuide={false}
            manualScale={scale} manualOffsetY={offset} onCameraFailure={setFailed}
            onFaceCountChange={n => setDetected(n > 0)} className="h-full w-full" />
            : <ModelView ref={viewer} frame={selected} />}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <div className="flex rounded-xl bg-white/95 p-1 text-xs font-semibold shadow-sm">
              {(["ar","3d"] as const).map(value => (
                <button type="button" key={value} aria-pressed={mode===value}
                  onClick={() => {
                    if (mode===value) return;
                    setMode(value); setDetected(false); setFailed(false); setNotice(""); setModelStatus("loading");
                  }}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 ${mode===value ? "bg-[#1769ff] text-white" : "text-[#415b50]"}`}>
                  {value==="ar" ? <><ScanFace size={15}/>Kamera AR</> : <><Box size={15}/>Model 3D</>}
                </button>
              ))}
            </div>
            <button type="button" aria-label="Layar penuh" onClick={toggleFullscreen} className="rounded-xl bg-white/95 p-3 shadow-sm"><Maximize size={16}/></button>
          </div>
          {!failed && <p role="status" className="pointer-events-none absolute bottom-3 left-1/2 w-max max-w-[94%] -translate-x-1/2 rounded-full bg-[#112c22]/80 px-4 py-2 text-center text-xs text-white">
            {live ? status : "Geser untuk memutar · Cubit untuk zoom"}
          </p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-[#1769ff]">{activeMeta?.name ?? selected.name}</h2>
              {activeMeta && (
                <span className="rounded bg-[#1769ff] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                  {activeMeta.priceLabel}
                </span>
              )}
              {activeMeta && (
                <span className="rounded-full border border-[#dce5de] bg-[#f4f7f5] px-2 py-0.5 text-[10px] font-semibold text-[#3f594c]">
                  {activeMeta.shape}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#617168]">
              {activeMeta ? `${activeMeta.series} · ${activeMeta.activeColorLabel}` : selected.color}
              {activeMeta && (
                <span className="ml-2 text-[#4c5e54] tabular-nums">
                  ({activeMeta.dimensions.lensWidth} □ {activeMeta.dimensions.bridgeWidth} - {activeMeta.dimensions.templeLength} mm)
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeMeta && (
              <Link
                href={`/marketplace/product/${activeMeta.slug}`}
                className="flex items-center gap-1.5 rounded-xl border border-[#1769ff] bg-white px-3 py-2.5 text-xs font-semibold text-[#1769ff] hover:bg-[#edf5ef]"
              >
                <ShoppingBag size={15} />
                Beli
              </Link>
            )}
            {live ? <button type="button" disabled={!detected || failed || modelStatus !== "ready"} onClick={capture}
              className="flex items-center gap-2 rounded-xl bg-[#1769ff] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"><Camera size={16}/>Simpan foto</button>
              : <div className="flex gap-1">
                <button aria-label="Perkecil" onClick={()=>viewer.current?.zoom(1.15)}><Minus/></button>
                <button aria-label="Perbesar" onClick={()=>viewer.current?.zoom(.85)}><Plus/></button>
                <button aria-label="Putar" onClick={()=>viewer.current?.rotate()}><RotateCw/></button>
                <button aria-label="Reset" onClick={reset}><RotateCcw/></button>
              </div>}
          </div>
        </div>

        {live && <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3 text-xs font-medium [&_button]:rounded-lg [&_button]:bg-[#edf4ef] [&_button]:p-2.5 [&_svg]:size-4">
          <div className="flex items-center gap-2">
            <button aria-label="Perkecil" onClick={()=>setScale(v=>Math.max(.7,v-.025))}><Minus/></button>
            <span className="tabular-nums">Ukuran {Math.round(scale*100)}%</span>
            <button aria-label="Perbesar" onClick={()=>setScale(v=>Math.min(1.4,v+.025))}><Plus/></button>
          </div>
          <div className="flex items-center gap-2">
            <button aria-label="Naikkan frame" onClick={()=>setOffset(v=>Math.min(50,v+2))}><ChevronUp/></button>
            <span>Posisi {offset}</span>
            <button aria-label="Turunkan frame" onClick={()=>setOffset(v=>Math.max(-50,v-2))}><ChevronDown/></button>
          </div>
          <button aria-label="Reset ukuran dan posisi" onClick={reset}><RotateCcw/></button>
        </div>}
        {notice && <p role="status" className="px-4 pb-3 text-xs">{notice}</p>}
      </div>

      <aside className="min-w-0 rounded-2xl border border-[#dce5de] bg-white p-4 lg:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1769ff]">Premium Series 2026</h2>
            <p className="text-[11px] text-[#617168]">EBC Flexi · Memory Steel · Happy Heart · Vallotton</p>
          </div>
          <span className="text-xs font-semibold text-[#617168] tabular-nums">{filteredFrames.length} model</span>
        </div>

        {/* Shape Series Filter Chips */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {SHAPE_OPTIONS.map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setSelectedShape(sh)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                selectedShape === sh
                  ? "bg-[#1769ff] text-white"
                  : "border border-[#dce5de] bg-[#f6f9f7] text-[#415b50] hover:border-[#1769ff]"
              }`}
            >
              {sh}
            </button>
          ))}
        </div>

        <div className="grid max-h-[min(62dvh,580px)] grid-cols-2 gap-3 overflow-y-auto p-0.5 pr-2 sm:grid-cols-3 lg:grid-cols-2">
          {filteredFrames.map(frame => {
            const meta = META_BY_ID.get(frame.id);
            const isSelected = selected === frame;
            return (
              <button type="button" key={frame.id} aria-pressed={isSelected}
                onClick={()=>choose(frame)} className={`relative overflow-hidden rounded-xl border bg-white text-left transition hover:border-[#1769ff] ${isSelected ? "border-[#1769ff] ring-1 ring-[#1769ff]" : "border-[#dce5de]"}`}>
                <div className="aspect-[2/1] border-b border-[#edf1ed] bg-white">
                  <ProductPhoto frame={frame} meta={meta} />
                </div>
                <div className={`p-2.5 text-xs ${isSelected ? "bg-[#edf5ef]" : "bg-white"}`}>
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate font-semibold text-[#182921]">{meta?.name ?? frame.name}</span>
                    {meta && <span className="shrink-0 text-[10px] font-bold text-[#1769ff] tabular-nums">{meta.priceLabel}</span>}
                  </div>
                  <span className="mt-0.5 block truncate text-[10px] text-[#617168]">
                    {meta ? `${meta.shape} · ${meta.series}` : frame.color}
                  </span>
                </div>
                {isSelected && <Check className="absolute right-2 top-2 rounded-full bg-[#1769ff] p-1 text-white" size={21}/>}
              </button>
            );
          })}
        </div>
      </aside>
    </section>
  );
}

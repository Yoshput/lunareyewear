"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Box,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Maximize,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  ScanFace,
  ShoppingBag,
  Upload,
  Trash2,
  Glasses,
} from "lucide-react";
import { VALUTTON_FRAMES, valuttonPhoto, type ValuttonFrame } from "@/lib/valutton";
import { PREMIUM_FRAMES, findPremiumFrame, type PremiumFrameMeta } from "@/lib/premiumCollection";
import ModelView, { type ValuttonViewHandle } from "./ValuttonModelView";
import FaceTracker, { type FaceTrackerHandle } from "@/components/ar/FaceTracker";
import type { LibraryFrame } from "@/lib/webArContract";
import { useLocalFrames } from "./useLocalFrames";

interface CollectionItem {
  id: string;
  kind: "glb" | "valutton";
  shape: "Aviator" | "Cat-Eye" | "Round" | "Square" | "Rectangle" | "Geometric" | "WebAR";
  labelLight: string;
  metaText: string;
  thumbnail: string;
  model3DSrc: string;
  fitWidthRatio: number;
  offsetY?: number;
  offsetZ?: number;
  rotationDeg?: number;
  isTinted?: boolean;
  slug?: string;
  valutton?: ValuttonFrame;
  glbSrc?: string;
}

const SHAPE_OPTIONS = [
  "Semua",
  "Aviator",
  "Cat-Eye",
  "Round",
  "Square",
  "Rectangle",
  "Geometric",
] as const;

const META_BY_ID = new Map<string, PremiumFrameMeta>(
  PREMIUM_FRAMES.map((m) => [m.valuttonId, m]),
);

function forgeFrame(
  key: string, name: string, shape: CollectionItem["shape"], image: string, fitWidthRatio: number,
): CollectionItem {
  const url = `/glasses/webar/${key}-v10.glb`;
  return {
    id: "forge-" + key,
    kind: "glb",
    shape,
    labelLight: name + " · Forge3D V10",
    metaText: name + " · Forge3D V10 · Model 3D",
    thumbnail: "/glasses/" + image,
    model3DSrc: url,
    glbSrc: url,
    fitWidthRatio,
  };
}

const FORGE3D_ITEMS: CollectionItem[] = [
  forgeFrame("aviator-silver", "Aviator Silver", "Aviator", "aviator-silver.webp", 1.55),
  forgeFrame("cateye-pastel", "Cat-Eye Pastel", "Cat-Eye", "cateye-pastel-v2.webp", 1.52),
  forgeFrame("sunglasses-real", "Lunar Noir Sun", "Square", "sunglasses-real.png", 1.56),
  forgeFrame("aviator-frame", "Aviator", "Aviator", "aviator-frame.png", 1.53),
  forgeFrame("sunglasses-square-metal", "Square Sun", "Square", "sunglasses-square-metal.png", 1.55),
];

export function isForgeFrame(id?: string | null) {
  return FORGE3D_ITEMS.some((item) => item.id === id);
}

const PREMIUM_ITEMS: CollectionItem[] = VALUTTON_FRAMES.map((f) => {
  const meta = META_BY_ID.get(f.id);
  const rawShape = meta?.shape ?? "Square";
  const shape: CollectionItem["shape"] =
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
    metaText: meta
      ? `${meta.name} · ${meta.series} · ${meta.activeColorLabel} (${meta.dimensions.lensWidth} □ ${meta.dimensions.bridgeWidth} - ${meta.dimensions.templeLength} mm)`
      : f.color,
    thumbnail: valuttonPhoto(f),
    model3DSrc: `valutton:${f.id}`,
    fitWidthRatio: 1.48,
    slug: meta?.slug,
    valutton: f,
  };
});

const ALL_ITEMS: CollectionItem[] = [...FORGE3D_ITEMS, ...PREMIUM_ITEMS];

function libraryItem(entry: LibraryFrame): CollectionItem {
  const local = entry.id.startsWith("local-");
  const series = entry.series || `Forge3D V${entry.version}`;
  return {
    id: entry.id,
    shape: entry.shape || "WebAR",
    kind: "glb",
    thumbnail: entry.thumbnail || "",
    labelLight: `${entry.name} · ${series}`,
    metaText: `${entry.name} · ${series}${local ? " · Lokal" : " · Model 3D"}`,
    model3DSrc: entry.url,
    glbSrc: entry.url,
    fitWidthRatio: entry.ratio,
    offsetY: entry.offsetY ?? 0,
    offsetZ: entry.offsetZ ?? 0,
    rotationDeg: entry.rotationDeg ?? 0,
    isTinted: entry.isTinted ?? false,
    slug: entry.slug,
  };
}

function LiveFitCheck() {
  const [report, setReport] = useState("");
  useEffect(() => {
    if (new URLSearchParams(location.search).get("fitDebug") !== "1") return;
    let last = 0, sum = 0, frames = 0, min = 0, max = 0, center = 0;
    const sample = (event: Event) => {
      const {yaw, errorPx} = (event as CustomEvent<{yaw: number; errorPx: number}>).detail;
      frames++;
      if (Math.abs(yaw) < 9) center++;
      sum += errorPx;
      min = Math.min(min, yaw);
      max = Math.max(max, yaw);
      const now = performance.now();
      if (now - last < 300) return;
      last = now;
      const prompt = center < 4 ? "Lihat lurus" : min > -20 || max < 20 ? "Toleh ke kedua sisi" : "Tiga arah terdeteksi";
      setReport(`${prompt} · ${Math.round(min)}° s.d. ${Math.round(max)}° · ${frames} sampel · Selisih filter ${(sum / frames).toFixed(2)} px`);
    };
    window.addEventListener("lunar:fit", sample);
    return () => window.removeEventListener("lunar:fit", sample);
  }, []);
  return report ? <p className="border-t border-[#dce4ee] px-4 py-2 text-xs text-[#314b72] tabular-nums">Uji AR V11 · {report}</p> : null;
}

function ProductPhoto({ item }: { item: CollectionItem }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-white p-1.5">
      {item.thumbnail ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.thumbnail}
        alt={`${item.shape} - ${item.labelLight}`}
        loading="lazy"
        className="h-full w-full object-contain object-center"
      />) : <Glasses className="mx-auto h-full w-1/2 text-[#6982aa]" strokeWidth={1} />}
      {item.kind === "glb" && (
        <span className="absolute left-1.5 top-1.5 rounded bg-[#1769ff] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white">
          3D GLB
        </span>
      )}
    </div>
  );
}

export default function ValuttonCollection({
  initialFrameId,
  catalog,
}: {
  initialFrameId?: string | null;
  catalog: LibraryFrame[];
}) {
  const local = useLocalFrames();
  const picker = useRef<HTMLInputElement>(null);
  const published = useMemo(() => [...ALL_ITEMS, ...catalog.map(libraryItem)], [catalog]);
  const all = useMemo(() => [...local.items.map(libraryItem), ...published], [local.items, published]);
  const resolvedInitial = useMemo(() => {
    const id = findPremiumFrame(initialFrameId)?.valuttonId ?? initialFrameId;
    return all.find((item) => item.id === id) ?? all[0];
  }, [initialFrameId, all]);

  const [selected, setSelected] = useState<CollectionItem>(resolvedInitial);
  const [selectedShape, setSelectedShape] =
    useState<(typeof SHAPE_OPTIONS)[number]>("Semua");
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
    setSelected(resolvedInitial);
    setSelectedShape("Semua");
  }, [resolvedInitial]);

  const filteredItems = useMemo(() => {
    if (selectedShape === "Semua") return all;
    return all.filter((item) => item.shape === selectedShape);
  }, [all, selectedShape]);

  const reset = () => {
    setScale(1);
    setOffset(0);
    viewer.current?.reset();
  };
  const choose = (item: CollectionItem) => {
    if (selected.id === item.id) return;
    setModelStatus("loading");
    setSelected(item);
    setNotice("");
    setScale(1);
    setOffset(0);
  };
  const capture = () => {
    const image = tracker.current?.captureFrame();
    if (!image) {
      setNotice("Kamera belum siap. Coba lagi setelah wajah terlihat.");
      return;
    }
    const link = document.createElement("a");
    link.href = image;
    link.download = `lunar-${selected.shape.toLowerCase()}-try-on.jpg`;
    link.click();
    setNotice("Foto berhasil disimpan.");
    // Send anonymous numeric slider adjustment (zero images, zero PII) for CMS calibration insight
    if (
      !selected.id.startsWith("local-") &&
      (Math.abs(scale - 1) >= 0.005 || Math.abs(offset) >= 1)
    ) {
      void fetch("/api/tryon/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelId: selected.id,
          scale,
          offsetY: offset,
        }),
      }).catch(() => {});
    }
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (fullscreenContent.current?.requestFullscreen)
        await fullscreenContent.current.requestFullscreen();
      else setNotice("Layar penuh tidak tersedia di browser ini.");
    } catch {
      setNotice("Layar penuh tidak tersedia di browser ini.");
    }
  };

  const live = mode === "ar";
  const status =
    modelStatus === "error"
      ? "Frame gagal dimuat. Coba model lain."
      : modelStatus === "loading"
        ? "Memuat frame…"
        : detected
          ? "Wajah terdeteksi"
          : "Posisikan wajah di tengah";

  return (
    <section
      aria-label="Frame Premium 2026"
      className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6"
    >
      <div className="min-w-0 overflow-hidden rounded-2xl border border-[#dce4ee] bg-white lg:sticky lg:top-20 lg:col-span-7">
        <div
          ref={fullscreenContent}
          className={`relative aspect-[4/3] overflow-hidden max-sm:aspect-square [&:fullscreen]:h-dvh ${
            live
              ? "bg-[#f4f7fb]"
              : "bg-[radial-gradient(ellipse_at_center,#1e3a6b_0%,#0b1b35_72%)]"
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
              isTinted={selected.isTinted ?? false}
              pivotOffset={{ x: 0, y: 0, z: selected.offsetZ ?? 0 }}
              rotationOffsetDeg={{ x: 0, y: 0, z: selected.rotationDeg ?? 0 }}
              ipdScaleRef={1}
              numFaces={1}
              beautyMode={false}
              scanIntro={false}
              showFaceGuide={false}
              manualScale={scale}
              manualOffsetY={(selected.offsetY ?? 0) + offset}
              onCameraFailure={setFailed}
              onFaceCountChange={(n) => setDetected(n > 0)}
              className="h-full w-full"
            />
          ) : (
            <ModelView
              ref={viewer}
              frame={selected.valutton}
              glbSrc={selected.glbSrc}
              title={`${selected.shape} - ${selected.labelLight}`}
            />
          )}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <div className="flex rounded-xl bg-white/95 p-1 text-xs font-semibold shadow-sm">
              {(["ar", "3d"] as const).map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={mode === value}
                  onClick={() => {
                    if (mode === value) return;
                    setMode(value);
                    setDetected(false);
                    setFailed(false);
                    setNotice("");
                    setModelStatus("loading");
                  }}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 ${
                    mode === value ? "bg-[#1769ff] text-white" : "text-[#4f5d6e]"
                  }`}
                >
                  {value === "ar" ? (
                    <>
                      <ScanFace size={15} />
                      Kamera AR
                    </>
                  ) : (
                    <>
                      <Box size={15} />
                      Model 3D
                    </>
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="Layar penuh"
              onClick={toggleFullscreen}
              className="cursor-pointer rounded-xl bg-white/95 p-3 shadow-sm"
            >
              <Maximize size={16} />
            </button>
          </div>
          {!failed && (
            <p
              role="status"
              className="pointer-events-none absolute bottom-3 left-1/2 w-max max-w-[94%] -translate-x-1/2 rounded-full bg-[#0b1b35]/85 px-4 py-2 text-center text-xs text-white"
            >
              {live ? status : "Geser untuk memutar · Cubit untuk zoom"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold text-[#0b1b35]">{selected.shape}</h2>
              {selected.kind === "glb" && (
                <span className="rounded-full bg-[#edf3ff] px-2 py-0.5 text-[10px] font-bold text-[#1769ff]">
                  3D GLB
                </span>
              )}
            </div>
            <p className="mt-0.5 break-words text-xs font-light text-[#505e70] tabular-nums">
              {selected.metaText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selected.id.startsWith("local-") && (
              <button type="button" disabled={local.busy} aria-label="Hapus salinan lokal"
                onClick={async () => { if (await local.remove(selected.id)) choose(published[0]); }}
                className="cursor-pointer rounded-xl bg-[#edf3ff] p-2.5 text-[#53675c] hover:text-red-600">
                <Trash2 size={16} />
              </button>
            )}
            {selected.slug && (
              <Link
                href={`/marketplace/product/${selected.slug}`}
                className="flex items-center gap-1.5 rounded-xl border border-[#1769ff] bg-white px-3 py-2.5 text-xs font-semibold text-[#1769ff] hover:bg-[#edf3ff]"
              >
                <ShoppingBag size={15} />
                Beli
              </Link>
            )}
            {live ? (
              <button
                type="button"
                disabled={!detected || failed || modelStatus !== "ready"}
                onClick={capture}
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#1769ff] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Camera size={16} />
                Simpan foto
              </button>
            ) : (
              <div className="flex gap-1 [&_button]:cursor-pointer [&_button]:rounded-lg [&_button]:bg-[#edf3ff] [&_button]:p-2.5 [&_button]:text-[#0b1b35]">
                <button type="button" aria-label="Perkecil" onClick={() => viewer.current?.zoom(1.15)}>
                  <Minus size={16} />
                </button>
                <button type="button" aria-label="Perbesar" onClick={() => viewer.current?.zoom(0.85)}>
                  <Plus size={16} />
                </button>
                <button type="button" aria-label="Putar" onClick={() => viewer.current?.rotate()}>
                  <RotateCw size={16} />
                </button>
                <button type="button" aria-label="Reset" onClick={reset}>
                  <RotateCcw size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {live && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5ebf3] p-3 text-xs font-medium [&_button]:cursor-pointer [&_button]:rounded-lg [&_button]:bg-[#edf3ff] [&_button]:p-2.5 [&_button]:text-[#0b1b35] [&_svg]:size-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Perkecil"
                onClick={() => setScale((v) => Math.max(0.7, +(v - 0.025).toFixed(3)))}
              >
                <Minus />
              </button>
              <span className="tabular-nums">Ukuran {Math.round(scale * 100)}%</span>
              <button
                type="button"
                aria-label="Perbesar"
                onClick={() => setScale((v) => Math.min(1.4, +(v + 0.025).toFixed(3)))}
              >
                <Plus />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Naikkan frame"
                onClick={() => setOffset((v) => Math.min(50, v + 2))}
              >
                <ChevronUp />
              </button>
              <span className="tabular-nums">Posisi {offset}</span>
              <button
                type="button"
                aria-label="Turunkan frame"
                onClick={() => setOffset((v) => Math.max(-50, v - 2))}
              >
                <ChevronDown />
              </button>
            </div>
            <button type="button" aria-label="Reset ukuran dan posisi" onClick={reset}>
              <RotateCcw />
            </button>
          </div>
        )}
        {live && <LiveFitCheck key={selected.id} />}
        {notice && (
          <p role="status" className="px-4 pb-3 text-xs text-[#0b1b35]">
            {notice}
          </p>
        )}
      </div>

      <aside className="min-w-0 rounded-2xl border border-[#dce4ee] bg-white p-4 lg:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1769ff]">Premium Series 2026</h2>
            <p className="text-[11px] text-[#4f5d6e]">
              Forge3D · EBC Flexi · Memory Steel · Happy Heart · Vallotton
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {local.enabled && <>
              <input ref={picker} type="file" accept=".glb" hidden aria-label="Berkas GLB WebAR"
                onChange={async event => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  const item = await local.add(file);
                  if (item) {
                    setSelectedShape("Semua");
                    choose(libraryItem(item));
                  }
                }} />
              <button type="button" disabled={local.busy} onClick={() => picker.current?.click()}
                title="Pilih GLB WebAR dari Forge3D. Hanya tersimpan di browser ini."
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#edf3ff] px-2.5 py-2 text-xs font-semibold text-[#1769ff] hover:bg-blue-100">
                <Upload size={14} />{local.busy ? "Memeriksa…" : "Impor GLB"}
              </button>
            </>}
            <span className="text-xs font-semibold text-[#4f5d6e] tabular-nums">
              {filteredItems.length} model
            </span>
          </div>
        </div>
        {local.note && <p role="status" className="mb-3 rounded-lg bg-[#edf3ff] p-2 text-xs text-[#314b72]">{local.note}</p>}

        {/* Shape Series Filter Chips */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {SHAPE_OPTIONS.map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setSelectedShape(sh)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                selectedShape === sh
                  ? "bg-[#1769ff] text-white"
                  : "border border-[#dce4ee] bg-[#f4f7fb] text-[#4f5d6e] hover:border-[#1769ff]"
              }`}
            >
              {sh}
            </button>
          ))}
        </div>

        <div className="grid max-h-[min(62dvh,580px)] grid-cols-2 gap-3 overflow-y-auto p-0.5 pr-2 sm:grid-cols-3 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const isSelected = selected.id === item.id;
            return (
              <button
                type="button"
                key={item.id}
                aria-pressed={isSelected}
                onClick={() => choose(item)}
                className={`relative cursor-pointer overflow-hidden rounded-xl border bg-white text-left transition hover:border-[#1769ff] ${
                  isSelected
                    ? "border-[#1769ff] ring-1 ring-[#1769ff]"
                    : "border-[#dce4ee]"
                }`}
              >
                <div className="aspect-[2/1] border-b border-[#edf1f6] bg-white">
                  <ProductPhoto item={item} />
                </div>
                <div className={`p-2.5 text-xs ${isSelected ? "bg-[#edf3ff]" : "bg-white"}`}>
                  <span className="block truncate font-bold text-[#0b1b35]">
                    {item.shape}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] font-light text-[#505e70]">
                    {item.labelLight}
                  </span>
                </div>
                {isSelected && (
                  <Check
                    className="absolute right-2 top-2 rounded-full bg-[#1769ff] p-1 text-white"
                    size={21}
                  />
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </section>
  );
}

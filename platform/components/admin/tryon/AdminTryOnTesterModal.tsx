"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Camera,
  CheckCircle2,
  Maximize,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  ScanFace,
  X,
} from "lucide-react";
import FaceTracker, { type FaceTrackerHandle } from "@/components/ar/FaceTracker";
import ModelView, { type ValuttonViewHandle } from "@/components/try-on/ValuttonModelView";
import type {
  TryOn3DModelRecord,
  TryOn3DShape,
  TryOnQACheck,
} from "@/lib/db/tryOnModelsRepository";

const SHAPE_OPTIONS: TryOn3DShape[] = [
  "Aviator",
  "Cat-Eye",
  "Round",
  "Square",
  "Rectangle",
  "Geometric",
];

export interface AdminTesterTarget {
  mode: "preview" | "saved";
  name: string;
  shape: TryOn3DShape;
  series: string;
  marketplaceSlug?: string;
  glbUrl: string;
  fitWidthRatio: number;
  offsetY: number;
  offsetZ: number;
  rotationDeg: number;
  isTinted: boolean;
  qa: TryOnQACheck;
  record?: TryOn3DModelRecord;
}

interface Props {
  target: AdminTesterTarget;
  saving?: boolean;
  onClose: () => void;
  onApplyPreviewCalibration?: (vals: {
    fitWidthRatio: number;
    offsetY: number;
    offsetZ: number;
    rotationDeg: number;
    isTinted: boolean;
    shape: TryOn3DShape;
    name: string;
  }) => void;
  onSaveModel?: (
    updated: {
      name: string;
      shape: TryOn3DShape;
      series: string;
      marketplaceSlug: string;
      fitWidthRatio: number;
      offsetY: number;
      offsetZ: number;
      rotationDeg: number;
      isTinted: boolean;
      qa: TryOnQACheck;
    },
    overrideStatus?: "draft" | "published",
  ) => Promise<void> | void;
}

export default function AdminTryOnTesterModal({
  target,
  saving = false,
  onClose,
  onApplyPreviewCalibration,
  onSaveModel,
}: Props) {
  const [name, setName] = useState(target.name);
  const [shape, setShape] = useState<TryOn3DShape>(target.shape);
  const [series, setSeries] = useState(target.series);
  const [marketplaceSlug, setMarketplaceSlug] = useState(target.marketplaceSlug ?? "");
  const [fitWidthRatio, setFitWidthRatio] = useState(target.fitWidthRatio);
  const [offsetY, setOffsetY] = useState(target.offsetY);
  const [offsetZ, setOffsetZ] = useState(target.offsetZ);
  const [rotationDeg, setRotationDeg] = useState(target.rotationDeg);
  const [isTinted, setIsTinted] = useState(target.isTinted);
  const [qa, setQa] = useState<TryOnQACheck>({ ...target.qa });

  const [viewMode, setViewMode] = useState<"ar" | "3d">("ar");
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">("loading");
  const [detected, setDetected] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");

  const stageRef = useRef<HTMLDivElement>(null);
  const trackerRef = useRef<FaceTrackerHandle>(null);
  const viewerRef = useRef<ValuttonViewHandle>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (stageRef.current?.requestFullscreen) await stageRef.current.requestFullscreen();
    } catch {
      setNotice("Layar penuh tidak tersedia di browser ini.");
    }
  };

  const captureTest = () => {
    const image = trackerRef.current?.captureFrame();
    if (!image) {
      setNotice("Kamera belum siap. Posisikan wajah di tengah frame.");
      return;
    }
    const link = document.createElement("a");
    link.href = image;
    link.download = `admin-qa-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "frame"}.jpg`;
    link.click();
    setNotice("Snapshot uji QA berhasil diunduh.");
  };

  const resetCalibration = () => {
    setFitWidthRatio(target.fitWidthRatio);
    setOffsetY(0);
    setOffsetZ(0);
    setRotationDeg(0);
    viewerRef.current?.reset();
    setNotice("Nilai kalibrasi direset ke awal.");
  };

  const live = viewMode === "ar";
  const qaComplete = Boolean(qa.front && qa.left && qa.right);
  const statusLabel =
    modelStatus === "error"
      ? "Model gagal dimuat. Periksa format GLB."
      : modelStatus === "loading"
        ? "Memuat model 3D..."
        : detected
          ? "Wajah terdeteksi"
          : "Posisikan wajah di tengah";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Studio Uji Coba Try-On ${name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b35]/70 p-3 sm:p-5 backdrop-blur-sm"
    >
      <div className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#dce4ee] bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#dce4ee] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-bold text-[#0b1b35]">
                Studio Uji Try-On & Kalibrasi
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  target.mode === "preview"
                    ? "bg-[#edf3ff] text-[#1769ff]"
                    : target.record?.status === "published"
                      ? "bg-[#1769ff] text-white"
                      : "bg-[#ffedd5] text-[#c2410c]"
                }`}
              >
                {target.mode === "preview"
                  ? "Pratinjau Lokal (Belum Diunggah)"
                  : target.record?.status === "published"
                    ? "Published"
                    : "Draft Internal"}
              </span>
            </div>
            <p className="truncate text-xs text-[#4f5d6e]">
              {name} - hanya terlihat di Admin CMS sampai di-Publish.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#dce4ee] p-2 text-[#4f5d6e] hover:bg-[#f4f7fb] hover:text-[#0b1b35]"
            aria-label="Tutup studio uji coba"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content: Live viewport left + Calibration & QA controls right */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Viewport */}
          <div className="flex flex-col border-b border-[#dce4ee] bg-[#f7f9fc] p-3 sm:p-4 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div
              ref={stageRef}
              className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#dce4ee] [&:fullscreen]:h-dvh [&:fullscreen]:rounded-none ${
                live
                  ? "bg-[#eef3f9]"
                  : "bg-[radial-gradient(ellipse_at_center,#1e3a6b_0%,#0b1b35_72%)]"
              }`}
            >
              {live ? (
                <FaceTracker
                  ref={trackerRef}
                  glassesSrc=""
                  model3DSrc={target.glbUrl}
                  onModelStatus={setModelStatus}
                  renderMode="3d"
                  fitWidthRatio={fitWidthRatio}
                  isTinted={isTinted}
                  pivotOffset={{ x: 0, y: 0, z: offsetZ }}
                  rotationOffsetDeg={{ x: 0, y: 0, z: rotationDeg }}
                  ipdScaleRef={1}
                  numFaces={1}
                  beautyMode={false}
                  scanIntro={false}
                  showFaceGuide={false}
                  manualScale={1}
                  manualOffsetY={offsetY}
                  onCameraFailure={setFailed}
                  onFaceCountChange={(n) => setDetected(n > 0)}
                  className="h-full w-full"
                />
              ) : (
                <ModelView ref={viewerRef} glbSrc={target.glbUrl} title={name} />
              )}

              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                <div className="flex rounded-xl bg-white/95 p-1 text-xs font-semibold shadow-sm">
                  {(["ar", "3d"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={viewMode === m}
                      onClick={() => {
                        if (viewMode === m) return;
                        setViewMode(m);
                        setDetected(false);
                        setFailed(false);
                        setNotice("");
                        setModelStatus("loading");
                      }}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                        viewMode === m ? "bg-[#1769ff] text-white" : "text-[#4f5d6e]"
                      }`}
                    >
                      {m === "ar" ? (
                        <>
                          <ScanFace className="h-3.5 w-3.5" />
                          <span>Kamera AR</span>
                        </>
                      ) : (
                        <>
                          <Box className="h-3.5 w-3.5" />
                          <span>Model 3D</span>
                        </>
                      )}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  aria-label="Layar penuh"
                  className="cursor-pointer rounded-xl bg-white/95 p-2.5 text-[#0b1b35] shadow-sm"
                >
                  <Maximize className="h-4 w-4" />
                </button>
              </div>

              {!failed && (
                <p
                  role="status"
                  className="pointer-events-none absolute bottom-3 left-1/2 w-max max-w-[92%] -translate-x-1/2 rounded-full bg-[#0b1b35]/85 px-3.5 py-1.5 text-center text-[11px] font-medium text-white"
                >
                  {live ? statusLabel : "Geser untuk memutar - Cubit atau scroll untuk zoom"}
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {live ? (
                <button
                  type="button"
                  disabled={!detected || failed || modelStatus !== "ready"}
                  onClick={captureTest}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1769ff] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-45"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Simpan Snapshot Uji</span>
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Perkecil"
                    onClick={() => viewerRef.current?.zoom(1.15)}
                    className="cursor-pointer rounded-lg border border-[#dce4ee] bg-white p-2 text-[#0b1b35]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Perbesar"
                    onClick={() => viewerRef.current?.zoom(0.85)}
                    className="cursor-pointer rounded-lg border border-[#dce4ee] bg-white p-2 text-[#0b1b35]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Putar"
                    onClick={() => viewerRef.current?.rotate()}
                    className="cursor-pointer rounded-lg border border-[#dce4ee] bg-white p-2 text-[#0b1b35]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset sudut"
                    onClick={() => viewerRef.current?.reset()}
                    className="cursor-pointer rounded-lg border border-[#dce4ee] bg-white p-2 text-[#0b1b35]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={resetCalibration}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-white px-3 py-2 text-xs font-semibold text-[#0b1b35] hover:bg-[#edf3ff]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Kalibrasi</span>
              </button>
            </div>

            {notice && (
              <p role="status" className="mt-2 text-xs font-medium text-[#0d52d6]">
                {notice}
              </p>
            )}
          </div>

          {/* Right Panel: Metadata + Live Sliders + 3-Angle QA */}
          <div className="flex flex-col gap-4 p-4 lg:col-span-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span>Nama Frame</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span>Bentuk</span>
                <select
                  value={shape}
                  onChange={(e) => setShape(e.target.value as TryOn3DShape)}
                  className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium"
                >
                  {SHAPE_OPTIONS.map((sh) => (
                    <option key={sh} value={sh}>
                      {sh}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {target.mode === "saved" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
                  <span>Label Seri</span>
                  <input
                    type="text"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium"
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
                  <span>Slug Marketplace</span>
                  <input
                    type="text"
                    value={marketplaceSlug}
                    onChange={(e) => setMarketplaceSlug(e.target.value)}
                    placeholder="opsional"
                    className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium"
                  />
                </label>
              </div>
            )}

            <div className="space-y-3 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-3.5">
              <p className="text-xs font-bold text-[#0b1b35]">Kalibrasi Real-Time</p>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Fit Width Ratio</span>
                  <span className="tabular-nums text-[#1769ff]">{fitWidthRatio.toFixed(3)}</span>
                </span>
                <input
                  type="range"
                  min={1.15}
                  max={2.1}
                  step={0.01}
                  value={fitWidthRatio}
                  onChange={(e) => setFitWidthRatio(Number(e.target.value))}
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Offset Y (px)</span>
                  <span className="tabular-nums text-[#1769ff]">{offsetY} px</span>
                </span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Offset Z Bridge (m)</span>
                  <span className="tabular-nums text-[#1769ff]">{offsetZ.toFixed(3)} m</span>
                </span>
                <input
                  type="range"
                  min={-0.02}
                  max={0.02}
                  step={0.001}
                  value={offsetZ}
                  onChange={(e) => setOffsetZ(Number(e.target.value))}
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Koreksi Roll (°)</span>
                  <span className="tabular-nums text-[#1769ff]">{rotationDeg}°</span>
                </span>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={rotationDeg}
                  onChange={(e) => setRotationDeg(Number(e.target.value))}
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0b1b35]">
                <input
                  type="checkbox"
                  checked={isTinted}
                  onChange={(e) => setIsTinted(e.target.checked)}
                  className="h-4 w-4 accent-[#1769ff]"
                />
                <span>Lensa sunglasses / tinted gelap</span>
              </label>
            </div>

            {target.mode === "saved" && (
              <div className="space-y-2 rounded-xl border border-[#bfdbfe] bg-[#edf3ff] p-3.5">
                <p className="text-xs font-bold text-[#0b1b35]">
                  Checklist QA 3-Arah (Wajib sebelum Publish)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["front", "Depan 0°"],
                      ["left", "Kiri -30°"],
                      ["right", "Kanan +30°"],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#dce4ee] bg-white px-2 py-2 text-[11px] font-semibold text-[#0b1b35]"
                    >
                      <input
                        type="checkbox"
                        checked={qa[key]}
                        onChange={(e) => setQa({ ...qa, [key]: e.target.checked })}
                        className="h-3.5 w-3.5 accent-[#1769ff]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <label className="block space-y-1 pt-1 text-[11px] font-semibold text-[#0b1b35]">
                  <span>Catatan QA</span>
                  <input
                    type="text"
                    value={qa.notes ?? ""}
                    onChange={(e) => setQa({ ...qa, notes: e.target.value })}
                    placeholder="Contoh: posisi hidung pas, gagang rapi di 3 sudut"
                    className="w-full rounded-lg border border-[#dce4ee] bg-white px-2.5 py-1.5 text-xs font-normal"
                  />
                </label>
              </div>
            )}

            <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-[#eef2f7] pt-3">
              {target.mode === "preview" ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-xl border border-[#dce4ee] bg-white px-4 py-2 text-xs font-semibold text-[#0b1b35] hover:bg-[#f4f7fb]"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPreviewCalibration?.({
                        fitWidthRatio,
                        offsetY,
                        offsetZ,
                        rotationDeg,
                        isTinted,
                        shape,
                        name: name.trim() || target.name,
                      });
                      onClose();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1769ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d52d6]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Gunakan Kalibrasi di Form Upload</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void onSaveModel?.(
                        {
                          name,
                          shape,
                          series,
                          marketplaceSlug,
                          fitWidthRatio,
                          offsetY,
                          offsetZ,
                          rotationDeg,
                          isTinted,
                          qa,
                        },
                        "draft",
                      )
                    }
                    className="cursor-pointer rounded-xl border border-[#dce4ee] bg-white px-4 py-2 text-xs font-semibold text-[#0b1b35] hover:bg-[#f4f7fb] disabled:opacity-50"
                  >
                    Simpan Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving || !qaComplete}
                    onClick={() =>
                      void onSaveModel?.(
                        {
                          name,
                          shape,
                          series,
                          marketplaceSlug,
                          fitWidthRatio,
                          offsetY,
                          offsetZ,
                          rotationDeg,
                          isTinted,
                          qa,
                        },
                        "published",
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1769ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d52d6] disabled:opacity-45"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{saving ? "Menyimpan..." : "Publish ke /try-on"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

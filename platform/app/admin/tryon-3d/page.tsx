"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Box,
  CheckCircle2,
  ExternalLink,
  Glasses,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { frameLabel, inspectWebAR, maxFrameBytes } from "@/lib/webArContract";
import type {
  TryOn3DModelRecord,
  TryOn3DShape,
  TryOnCalibrationFeedback,
} from "@/lib/db/tryOnModelsRepository";

const SHAPE_OPTIONS: TryOn3DShape[] = [
  "Aviator",
  "Cat-Eye",
  "Round",
  "Square",
  "Rectangle",
  "Geometric",
];

async function renderGlbThumbnailBlob(data: ArrayBuffer): Promise<Blob | null> {
  try {
    const [THREE, { GLTFLoader }, { MeshoptDecoder }, { disposeValuttonModel }] =
      await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
        import("@/lib/valuttonGeometry"),
      ]);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const { scene: model } = await loader.parseAsync(data, "");
    let renderer: InstanceType<typeof THREE.WebGLRenderer> | undefined;
    try {
      const box = new THREE.Box3().setFromObject(model, true);
      const span = box.getSize(new THREE.Vector3());
      const scene = new THREE.Scene();
      model.position.sub(box.getCenter(new THREE.Vector3()));
      const width = Math.max(span.x, span.y * 2, 0.05) * 0.54;
      const camera = new THREE.OrthographicCamera(
        -width,
        width,
        width / 2,
        -width / 2,
        0.01,
        3,
      );
      camera.position.z = 1;
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(-0.5, 0.8, 1);
      scene.add(model, new THREE.HemisphereLight(0xffffff, 0xbcc4da, 1.7), key);
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(384, 192);
      renderer.setClearColor(0xffffff);
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL("image/webp", 0.88);
      const res = await fetch(dataUrl);
      return await res.blob();
    } finally {
      disposeValuttonModel(model);
      renderer?.dispose();
      renderer?.forceContextLoss();
    }
  } catch {
    return null;
  }
}

export default function AdminTryOn3DPage() {
  const [models, setModels] = useState<TryOn3DModelRecord[]>([]);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, TryOnCalibrationFeedback>>({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Upload form state
  const glbInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const [glbFile, setGlbFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [uploadName, setUploadName] = useState("");
  const [uploadShape, setUploadShape] = useState<TryOn3DShape>("Square");
  const [uploadSeries, setUploadSeries] = useState("Forge3D V10");
  const [uploadSlug, setUploadSlug] = useState("");
  const [uploadTinted, setUploadTinted] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<{ version: number; ratio: number } | null>(null);
  const [uploading, setUploading] = useState(false);

  // Calibration & QA modal state
  const [editing, setEditing] = useState<TryOn3DModelRecord | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const showNotice = useCallback((type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadModels = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/tryon-models", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memuat data.");
      }
      setModels(Array.isArray(json.data) ? json.data : []);
      setFeedbackMap(json.feedback && typeof json.feedback === "object" ? json.feedback : {});
    } catch (err) {
      showNotice("err", err instanceof Error ? err.message : "Gagal memuat model 3D.");
    } finally {
      setLoading(false);
    }
  }, [showNotice]);

  useEffect(() => {
    void loadModels();
  }, [loadModels]);

  const handleGlbPick = async (file: File | null) => {
    setGlbFile(null);
    setUploadInfo(null);
    if (!file) return;
    if (!/\.glb$/i.test(file.name) || file.size >= maxFrameBytes) {
      showNotice("err", "Pilih file .glb WebAR di bawah 1 MB.");
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = inspectWebAR(bytes);
      setGlbFile(file);
      setUploadInfo(info);
      setUploadName((prev) => prev || frameLabel(file.name));
      setUploadSeries(`Forge3D V${info.version}`);
      showNotice("ok", `GLB valid: Forge3D V${info.version} (rasio ${info.ratio.toFixed(2)}).`);
    } catch (err) {
      showNotice(
        "err",
        err instanceof Error ? err.message : "File tidak memenuhi kontrak GLB WebAR.",
      );
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!glbFile || !uploadInfo) {
      showNotice("err", "Pilih file GLB WebAR yang valid terlebih dahulu.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("glb", glbFile);
      formData.append("name", uploadName.trim() || frameLabel(glbFile.name));
      formData.append("shape", uploadShape);
      formData.append("series", uploadSeries.trim() || `Forge3D V${uploadInfo.version}`);
      formData.append("marketplaceSlug", uploadSlug.trim());
      formData.append("fitWidthRatio", String(uploadInfo.ratio));
      formData.append("isTinted", String(uploadTinted));

      if (thumbFile) {
        formData.append("thumbnail", thumbFile);
      } else {
        const autoBlob = await renderGlbThumbnailBlob(await glbFile.arrayBuffer());
        if (autoBlob) {
          formData.append(
            "thumbnail",
            new File([autoBlob], "thumbnail.webp", { type: "image/webp" }),
          );
        }
      }

      const res = await fetch("/api/admin/tryon-models", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal mengunggah model 3D.");
      }

      setGlbFile(null);
      setThumbFile(null);
      setUploadName("");
      setUploadSlug("");
      setUploadTinted(false);
      setUploadInfo(null);
      if (glbInputRef.current) glbInputRef.current.value = "";
      if (thumbInputRef.current) thumbInputRef.current.value = "";

      showNotice("ok", `Model "${json.data.name}" diunggah sebagai Draft. Lakukan QA 3-arah sebelum Publish.`);
      await loadModels();
    } catch (err) {
      showNotice("err", err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (overrideStatus?: "draft" | "published") => {
    if (!editing) return;
    setSavingEdit(true);
    try {
      const payload = {
        name: editing.name,
        shape: editing.shape,
        series: editing.series,
        marketplaceSlug: editing.marketplaceSlug ?? "",
        fitWidthRatio: editing.fitWidthRatio,
        offsetY: editing.offsetY,
        offsetZ: editing.offsetZ,
        rotationDeg: editing.rotationDeg,
        isTinted: editing.isTinted,
        qa: editing.qa,
        status: overrideStatus ?? editing.status,
      };
      const res = await fetch(`/api/admin/tryon-models/${encodeURIComponent(editing.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menyimpan perubahan.");
      }
      setEditing(null);
      showNotice(
        "ok",
        overrideStatus === "published"
          ? `"${json.data.name}" berhasil di-Publish ke /try-on.`
          : `Kalibrasi "${json.data.name}" disimpan.`,
      );
      await loadModels();
    } catch (err) {
      showNotice("err", err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleResetFeedback = async (modelId: string) => {
    try {
      const res = await fetch(`/api/admin/tryon-models/${encodeURIComponent(modelId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetFeedback: true }),
      });
      if (res.ok) {
        showNotice("ok", "Statistik feedback anonim direset.");
        await loadModels();
      }
    } catch {
      showNotice("err", "Gagal mereset feedback.");
    }
  };

  const handleDelete = async (model: TryOn3DModelRecord) => {
    if (!window.confirm(`Hapus model "${model.name}" dari CMS dan /try-on?`)) return;
    try {
      const res = await fetch(`/api/admin/tryon-models/${encodeURIComponent(model.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menghapus.");
      }
      showNotice("ok", `Model "${model.name}" dihapus.`);
      await loadModels();
    } catch (err) {
      showNotice("err", err instanceof Error ? err.message : "Hapus gagal.");
    }
  };

  const publishedCount = models.filter((m) => m.status === "published").length;
  const draftCount = models.length - publishedCount;
  const totalFeedback = Object.values(feedbackMap).reduce((sum, f) => sum + (f.samples || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0b1b35]">
            Model 3D Try-On & QA Studio
          </h1>
          <p className="mt-1 text-sm text-[#4f5d6e]">
            Unggah file GLB WebAR dari Forge3D V10+, atur preset kalibrasi hidung, centang QA 3-arah, lalu Publish ke /try-on tanpa redeploy.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/try-on?fitDebug=1"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Buka Try-On Debug</span>
          </Link>
          <button
            type="button"
            onClick={() => void loadModels()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0b1b35] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1769ff]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "ok"
              ? "border-[#bfdbfe] bg-[#edf3ff] text-[#0d52d6]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Summary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#dce4ee] bg-white p-4">
          <p className="text-xs font-medium text-[#4f5d6e]">Published (Aktif di Publik)</p>
          <p className="mt-1 text-2xl font-bold text-[#0b1b35] tabular-nums">{publishedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#dce4ee] bg-white p-4">
          <p className="text-xs font-medium text-[#4f5d6e]">Draft (Menunggu QA 3-Arah)</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c] tabular-nums">{draftCount}</p>
        </div>
        <div className="rounded-2xl border border-[#dce4ee] bg-white p-4">
          <p className="text-xs font-medium text-[#4f5d6e]">Sampel Feedback Kalibrasi Anonim</p>
          <p className="mt-1 text-2xl font-bold text-[#1769ff] tabular-nums">{totalFeedback}</p>
        </div>
      </div>

      {/* Upload new WebAR GLB */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-[#dce4ee] bg-white p-5 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-[#1769ff]" />
          <h2 className="text-base font-bold text-[#0b1b35]">Upload GLB WebAR Baru</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0b1b35]">
              Berkas Model .GLB (Forge3D V10+, &lt; 1 MB) *
            </label>
            <input
              ref={glbInputRef}
              type="file"
              accept=".glb"
              onChange={(e) => void handleGlbPick(e.target.files?.[0] ?? null)}
              className="block w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-2 text-xs text-[#0b1b35]"
            />
            {uploadInfo && (
              <p className="text-[11px] font-medium text-[#0d52d6]">
                Terverifikasi: Forge3D V{uploadInfo.version} · Rasio lebar otomatis {uploadInfo.ratio.toFixed(3)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0b1b35]">
              Thumbnail (Opsional - otomatis dibuat jika kosong)
            </label>
            <input
              ref={thumbInputRef}
              type="file"
              accept="image/webp,image/png,image/jpeg"
              onChange={(e) => setThumbFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-2 text-xs text-[#0b1b35]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
            <span>Nama Frame *</span>
            <input
              type="text"
              required
              value={uploadName}
              onChange={(e) => setUploadName(e.target.value)}
              placeholder="Contoh: Lunar Vega Black"
              className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-[#0b1b35]"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
            <span>Bentuk Frame</span>
            <select
              value={uploadShape}
              onChange={(e) => setUploadShape(e.target.value as TryOn3DShape)}
              className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-[#0b1b35]"
            >
              {SHAPE_OPTIONS.map((sh) => (
                <option key={sh} value={sh}>
                  {sh}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
            <span>Label Seri</span>
            <input
              type="text"
              value={uploadSeries}
              onChange={(e) => setUploadSeries(e.target.value)}
              placeholder="Forge3D V10"
              className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-[#0b1b35]"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
            <span>Slug Marketplace (Opsional)</span>
            <input
              type="text"
              value={uploadSlug}
              onChange={(e) => setUploadSlug(e.target.value)}
              placeholder="lunar-vega-black"
              className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs font-medium text-[#0b1b35]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0b1b35]">
            <input
              type="checkbox"
              checked={uploadTinted}
              onChange={(e) => setUploadTinted(e.target.checked)}
              className="h-4 w-4 accent-[#1769ff]"
            />
            <span>Lensa sunglasses / tinted gelap</span>
          </label>
          <button
            type="submit"
            disabled={!glbFile || !uploadInfo || uploading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1769ff] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0d52d6] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Mengunggah..." : "Simpan sebagai Draft"}</span>
          </button>
        </div>
      </form>

      {/* Model list */}
      <div className="rounded-2xl border border-[#dce4ee] bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0b1b35]">Daftar Model 3D CMS</h2>
          <span className="text-xs text-[#4f5d6e] tabular-nums">{models.length} model</span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-xs text-[#4f5d6e]">Memuat model 3D...</p>
        ) : models.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dce4ee] bg-[#f7f9fc] py-10 text-center">
            <Box className="mx-auto mb-2 h-8 w-8 text-[#94a3b8]" />
            <p className="text-sm font-semibold text-[#0b1b35]">Belum ada model GLB di CMS</p>
            <p className="mt-1 text-xs text-[#4f5d6e]">
              5 model bawaan Forge3D V10 tetap aktif di /try-on. Upload model baru di form atas untuk menambahkan tanpa redeploy.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {models.map((m) => {
              const fb = feedbackMap[m.id];
              const qaCount = [m.qa.front, m.qa.left, m.qa.right].filter(Boolean).length;
              return (
                <div
                  key={m.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] p-4 sm:flex-row"
                >
                  <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#dce4ee] bg-white p-2 sm:w-36">
                    {m.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.thumbnailUrl}
                        alt={m.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Glasses className="h-10 w-10 text-[#94a3b8]" strokeWidth={1.2} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#0b1b35]">{m.name}</h3>
                        <p className="text-[11px] text-[#4f5d6e]">
                          {m.shape} · {m.series} · {(m.glbSizeBytes / 1024).toFixed(0)} KB
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          m.status === "published"
                            ? "bg-[#1769ff] text-white"
                            : "bg-[#ffedd5] text-[#c2410c]"
                        }`}
                      >
                        {m.status === "published" ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#4f5d6e] tabular-nums">
                      <span>Ratio: {m.fitWidthRatio.toFixed(2)}</span>
                      <span>OffsetY: {m.offsetY}px</span>
                      <span>OffsetZ: {m.offsetZ}</span>
                      <span>Rot: {m.rotationDeg}°</span>
                      <span>QA: {qaCount}/3</span>
                    </div>

                    {fb && fb.samples > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#bfdbfe] bg-[#edf3ff] px-3 py-1.5 text-[11px] text-[#0d52d6]">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Sparkles className="h-3 w-3" />
                          Saran ({fb.samples} sampel): skala{" "}
                          {fb.avgScaleDelta >= 0 ? "+" : ""}
                          {(fb.avgScaleDelta * 100).toFixed(1)}%, posisi{" "}
                          {fb.avgOffsetY >= 0 ? "+" : ""}
                          {fb.avgOffsetY.toFixed(1)} px
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...m,
                                fitWidthRatio: Number(
                                  Math.max(
                                    1.15,
                                    Math.min(2.1, m.fitWidthRatio * (1 + fb.avgScaleDelta)),
                                  ).toFixed(3),
                                ),
                                offsetY: Number(
                                  Math.max(-50, Math.min(50, m.offsetY + fb.avgOffsetY)).toFixed(1),
                                ),
                              })
                            }
                            className="cursor-pointer font-bold underline"
                          >
                            Terapkan
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleResetFeedback(m.id)}
                            className="cursor-pointer text-[#4f5d6e] hover:text-[#0b1b35]"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...m, qa: { ...m.qa } })}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0b1b35] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1769ff]"
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        <span>Kalibrasi & QA</span>
                      </button>
                      <Link
                        href={`/try-on?frame=${encodeURIComponent(m.id)}&fitDebug=1`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#dce4ee] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0b1b35] hover:border-[#1769ff]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Uji Kamera</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(m)}
                        className="ml-auto inline-flex cursor-pointer items-center rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                        aria-label={`Hapus ${m.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Built-in Anonymous Calibration Feedback Summary */}
      {Object.values(feedbackMap).filter((f) => !models.some((m) => m.id === f.modelId)).length > 0 && (
        <div className="rounded-2xl border border-[#dce4ee] bg-white p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0b1b35]">
            Feedback Kalibrasi Anonim (Model Bawaan Forge3D V10)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(feedbackMap)
              .filter((f) => !models.some((m) => m.id === f.modelId))
              .map((fb) => (
                <div
                  key={fb.modelId}
                  className="rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="truncate text-[#0b1b35]">{fb.modelId}</strong>
                    <button
                      type="button"
                      onClick={() => void handleResetFeedback(fb.modelId)}
                      className="cursor-pointer text-[10px] font-semibold text-[#4f5d6e] hover:text-[#0b1b35]"
                    >
                      Reset
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-[#4f5d6e] tabular-nums">
                    {fb.samples} sampel · Skala {fb.avgScaleDelta >= 0 ? "+" : ""}
                    {(fb.avgScaleDelta * 100).toFixed(1)}% · Posisi{" "}
                    {fb.avgOffsetY >= 0 ? "+" : ""}
                    {fb.avgOffsetY.toFixed(1)} px
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Calibration & 3-Angle QA Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b35]/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#dce4ee] bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#0b1b35]">
                  Kalibrasi & QA 3-Arah
                </h3>
                <p className="text-xs text-[#4f5d6e]">{editing.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[#4f5d6e] hover:bg-[#f4f7fb]"
                aria-label="Tutup modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span>Nama</span>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span>Bentuk</span>
                <select
                  value={editing.shape}
                  onChange={(e) =>
                    setEditing({ ...editing, shape: e.target.value as TryOn3DShape })
                  }
                  className="w-full rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-2 text-xs"
                >
                  {SHAPE_OPTIONS.map((sh) => (
                    <option key={sh} value={sh}>
                      {sh}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-4">
              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Fit Width Ratio (Lebar di Wajah)</span>
                  <span className="tabular-nums text-[#1769ff]">
                    {editing.fitWidthRatio.toFixed(3)}
                  </span>
                </span>
                <input
                  type="range"
                  min={1.15}
                  max={2.1}
                  step={0.01}
                  value={editing.fitWidthRatio}
                  onChange={(e) =>
                    setEditing({ ...editing, fitWidthRatio: Number(e.target.value) })
                  }
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Offset Y Default (px)</span>
                  <span className="tabular-nums text-[#1769ff]">{editing.offsetY} px</span>
                </span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={editing.offsetY}
                  onChange={(e) =>
                    setEditing({ ...editing, offsetY: Number(e.target.value) })
                  }
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Offset Z Bridge (m)</span>
                  <span className="tabular-nums text-[#1769ff]">
                    {editing.offsetZ.toFixed(3)} m
                  </span>
                </span>
                <input
                  type="range"
                  min={-0.02}
                  max={0.02}
                  step={0.001}
                  value={editing.offsetZ}
                  onChange={(e) =>
                    setEditing({ ...editing, offsetZ: Number(e.target.value) })
                  }
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#0b1b35]">
                <span className="flex justify-between">
                  <span>Koreksi Kemiringan Roll (°)</span>
                  <span className="tabular-nums text-[#1769ff]">{editing.rotationDeg}°</span>
                </span>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={editing.rotationDeg}
                  onChange={(e) =>
                    setEditing({ ...editing, rotationDeg: Number(e.target.value) })
                  }
                  className="w-full accent-[#1769ff]"
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0b1b35]">
                <input
                  type="checkbox"
                  checked={editing.isTinted}
                  onChange={(e) => setEditing({ ...editing, isTinted: e.target.checked })}
                  className="h-4 w-4 accent-[#1769ff]"
                />
                <span>Lensa sunglasses / tinted gelap</span>
              </label>
            </div>

            {/* 3-Angle QA Gate */}
            <div className="space-y-2 rounded-xl border border-[#bfdbfe] bg-[#edf3ff] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0b1b35]">
                  Checklist QA 3-Arah (Wajib sebelum Publish)
                </p>
                <Link
                  href={`/try-on?frame=${encodeURIComponent(editing.id)}&fitDebug=1`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0d52d6] underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Uji Debug
                </Link>
              </div>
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
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#dce4ee] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#0b1b35]"
                  >
                    <input
                      type="checkbox"
                      checked={editing.qa[key]}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          qa: { ...editing.qa, [key]: e.target.checked },
                        })
                      }
                      className="h-3.5 w-3.5 accent-[#1769ff]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <label className="block space-y-1 pt-1 text-[11px] font-semibold text-[#0b1b35]">
                <span>Catatan QA / Selisih Filter (px)</span>
                <input
                  type="text"
                  value={editing.qa.notes ?? ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      qa: { ...editing.qa, notes: e.target.value },
                    })
                  }
                  placeholder="Contoh: selisih filter 0.23 px, gagang rapi"
                  className="w-full rounded-lg border border-[#dce4ee] bg-white px-2.5 py-1.5 text-xs font-normal"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => void handleSaveEdit("draft")}
                className="cursor-pointer rounded-xl border border-[#dce4ee] bg-white px-4 py-2 text-xs font-semibold text-[#0b1b35] hover:bg-[#f4f7fb] disabled:opacity-50"
              >
                Simpan Draft
              </button>
              <button
                type="button"
                disabled={
                  savingEdit ||
                  !(editing.qa.front && editing.qa.left && editing.qa.right)
                }
                onClick={() => void handleSaveEdit("published")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1769ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d52d6] disabled:opacity-45"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{savingEdit ? "Menyimpan..." : "Publish ke /try-on"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

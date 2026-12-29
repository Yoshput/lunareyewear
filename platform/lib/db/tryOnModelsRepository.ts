import { readStore, writeStore } from "./storage";
import type { LibraryFrame } from "@/lib/webArContract";

export const TRYON_3D_SHAPES = [
  "Aviator",
  "Cat-Eye",
  "Round",
  "Square",
  "Rectangle",
  "Geometric",
] as const;

export type TryOn3DShape = (typeof TRYON_3D_SHAPES)[number];

export interface TryOnQACheck {
  front: boolean;
  left: boolean;
  right: boolean;
  maxErrorPx?: number;
  notes?: string;
  checkedAt?: string;
}

export interface TryOn3DModelRecord {
  id: string;
  name: string;
  shape: TryOn3DShape;
  series: string;
  glbUrl: string;
  glbStorageKey: string;
  glbStorageProvider: "r2" | "local";
  glbSizeBytes: number;
  thumbnailUrl?: string;
  thumbnailStorageKey?: string;
  thumbnailStorageProvider?: "r2" | "local";
  status: "draft" | "published";
  forgeVersion: number;
  fitWidthRatio: number;
  offsetY: number;
  offsetZ: number;
  rotationDeg: number;
  isTinted: boolean;
  marketplaceSlug?: string;
  qa: TryOnQACheck;
  createdAt: string;
  updatedAt: string;
}

export interface TryOnCalibrationFeedback {
  modelId: string;
  samples: number;
  sumScaleDelta: number;
  sumOffsetY: number;
  avgScaleDelta: number;
  avgOffsetY: number;
  lastUpdatedAt: string;
}

const MODELS_COLLECTION = "tryon_3d_models";
const FEEDBACK_COLLECTION = "tryon_calibration_feedback";
const MAX_FEEDBACK_MODELS = 200;

export async function getTryOn3DModels(onlyPublished = false): Promise<TryOn3DModelRecord[]> {
  const list = await readStore<TryOn3DModelRecord[]>(MODELS_COLLECTION, []);
  const safeList = Array.isArray(list) ? list : [];
  const filtered = onlyPublished
    ? safeList.filter((m) => m.status === "published")
    : safeList;
  return filtered.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

export async function getTryOn3DModelById(id: string): Promise<TryOn3DModelRecord | null> {
  const list = await getTryOn3DModels(false);
  return list.find((m) => m.id === id) ?? null;
}

export async function saveTryOn3DModel(record: TryOn3DModelRecord): Promise<TryOn3DModelRecord> {
  const list = await getTryOn3DModels(false);
  const idx = list.findIndex((m) => m.id === record.id);
  const next: TryOn3DModelRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
  };
  if (idx >= 0) {
    list[idx] = next;
  } else {
    list.unshift(next);
  }
  await writeStore(MODELS_COLLECTION, list);
  return next;
}

export async function deleteTryOn3DModel(id: string): Promise<TryOn3DModelRecord | null> {
  const list = await getTryOn3DModels(false);
  const target = list.find((m) => m.id === id) ?? null;
  if (!target) return null;
  const remaining = list.filter((m) => m.id !== id);
  await writeStore(MODELS_COLLECTION, remaining);
  return target;
}

export function isQAComplete(qa: TryOnQACheck | undefined): boolean {
  return Boolean(qa && qa.front && qa.left && qa.right);
}

export function toLibraryFrame(record: TryOn3DModelRecord): LibraryFrame {
  return {
    id: record.id,
    name: record.name,
    url: record.glbUrl,
    thumbnail: record.thumbnailUrl,
    version: record.forgeVersion,
    ratio: record.fitWidthRatio,
    shape: record.shape,
    series: record.series,
    offsetY: record.offsetY,
    offsetZ: record.offsetZ,
    rotationDeg: record.rotationDeg,
    isTinted: record.isTinted,
    slug: record.marketplaceSlug || undefined,
  };
}

export async function getTryOnFeedbackMap(): Promise<Record<string, TryOnCalibrationFeedback>> {
  const data = await readStore<Record<string, TryOnCalibrationFeedback>>(FEEDBACK_COLLECTION, {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

export async function recordTryOnCalibrationFeedback(
  modelId: string,
  scale: number,
  offsetY: number,
): Promise<TryOnCalibrationFeedback> {
  const cleanId = modelId.replace(/[^a-zA-Z0-9._:-]/g, "").slice(0, 80);
  const delta = Math.max(-0.3, Math.min(0.4, scale - 1));
  const clampedOffset = Math.max(-50, Math.min(50, offsetY));
  const map = await getTryOnFeedbackMap();

  const existing = map[cleanId];
  // Rolling cap at 500 samples so recent user adjustments stay responsive
  if (existing && existing.samples >= 500) {
    existing.samples = 250;
    existing.sumScaleDelta = existing.avgScaleDelta * 250;
    existing.sumOffsetY = existing.avgOffsetY * 250;
  }

  const nextSamples = (existing?.samples ?? 0) + 1;
  const nextSumScale = (existing?.sumScaleDelta ?? 0) + delta;
  const nextSumOffset = (existing?.sumOffsetY ?? 0) + clampedOffset;

  const updated: TryOnCalibrationFeedback = {
    modelId: cleanId,
    samples: nextSamples,
    sumScaleDelta: Number(nextSumScale.toFixed(4)),
    sumOffsetY: Number(nextSumOffset.toFixed(2)),
    avgScaleDelta: Number((nextSumScale / nextSamples).toFixed(4)),
    avgOffsetY: Number((nextSumOffset / nextSamples).toFixed(2)),
    lastUpdatedAt: new Date().toISOString(),
  };

  map[cleanId] = updated;

  const keys = Object.keys(map);
  if (keys.length > MAX_FEEDBACK_MODELS) {
    keys
      .sort((a, b) => (map[a].lastUpdatedAt || "").localeCompare(map[b].lastUpdatedAt || ""))
      .slice(0, keys.length - MAX_FEEDBACK_MODELS)
      .forEach((k) => delete map[k]);
  }

  await writeStore(FEEDBACK_COLLECTION, map);
  return updated;
}

export async function resetTryOnFeedback(modelId: string): Promise<void> {
  const map = await getTryOnFeedbackMap();
  if (modelId in map) {
    delete map[modelId];
    await writeStore(FEEDBACK_COLLECTION, map);
  }
}

import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import path from "node:path";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import { isR2Configured, uploadBufferToR2 } from "@/lib/r2Client";
import { writeLocalMediaFile } from "@/lib/localMedia";
import { addAuditLog } from "@/lib/db/repository";
import { inspectWebAR, maxFrameBytes } from "@/lib/webArContract";
import {
  getTryOn3DModels,
  getTryOnFeedbackMap,
  saveTryOn3DModel,
  TRYON_3D_SHAPES,
  type TryOn3DModelRecord,
  type TryOn3DShape,
} from "@/lib/db/tryOnModelsRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_THUMB_MIME: Record<string, string> = {
  "image/webp": ".webp",
  "image/png": ".png",
  "image/jpeg": ".jpg",
};
const MAX_THUMB_BYTES = 2 * 1024 * 1024; // 2 MB

function slugifySegment(input: string, fallback: string) {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || fallback
  );
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Number(Math.max(min, Math.min(max, n)).toFixed(4));
}

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const [models, feedback] = await Promise.all([
      getTryOn3DModels(false),
      getTryOnFeedbackMap(),
    ]);
    return NextResponse.json({
      success: true,
      data: models,
      feedback,
    });
  } catch (err) {
    console.error("GET /api/admin/tryon-models error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar model 3D Try-On." },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const formData = await req.formData();
    const glbFile = formData.get("glb");
    if (!(glbFile instanceof File)) {
      return NextResponse.json(
        { success: false, error: "File model .glb WebAR wajib diunggah." },
        { status: 400 },
      );
    }

    if (!/\.glb$/i.test(glbFile.name) || glbFile.size < 28 || glbFile.size >= maxFrameBytes) {
      return NextResponse.json(
        { success: false, error: "Gunakan file .glb WebAR di bawah 1 MB." },
        { status: 400 },
      );
    }

    const glbBytes = new Uint8Array(await glbFile.arrayBuffer());
    let contract: { version: number; ratio: number };
    try {
      contract = inspectWebAR(glbBytes);
    } catch (err) {
      return NextResponse.json(
        {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : "Berkas GLB tidak memenuhi kontrak WebAR Forge3D V10+.",
        },
        { status: 400 },
      );
    }

    const rawName = String(formData.get("name") || "").trim();
    const cleanName =
      rawName.slice(0, 64) ||
      path.basename(glbFile.name, ".glb").replace(/[-_]+/g, " ").trim().slice(0, 64) ||
      "Frame 3D Lunar";

    const rawShape = String(formData.get("shape") || "Square").trim();
    const shape: TryOn3DShape = (TRYON_3D_SHAPES as readonly string[]).includes(rawShape)
      ? (rawShape as TryOn3DShape)
      : "Square";

    const series = String(formData.get("series") || `Forge3D V${contract.version}`).trim().slice(0, 48);
    const marketplaceSlug = String(formData.get("marketplaceSlug") || "").trim().slice(0, 80);
    const fitWidthRatio = clampNum(formData.get("fitWidthRatio"), 1.15, 2.1, contract.ratio);
    const offsetY = clampNum(formData.get("offsetY"), -50, 50, 0);
    const offsetZ = clampNum(formData.get("offsetZ"), -0.05, 0.05, 0);
    const rotationDeg = clampNum(formData.get("rotationDeg"), -20, 20, 0);
    const isTinted = String(formData.get("isTinted") || "") === "true";

    const baseSlug = slugifySegment(cleanName, "frame-3d");
    const stamp = Date.now().toString(36);
    const id = `cms-${baseSlug}-${stamp}`;
    const useR2 = isR2Configured() && process.env.LUNAR_LOCAL_STORAGE !== "1";

    const glbKey = `tryon-3d/${id}.glb`;
    let glbUrl = "";
    const glbBuffer = Buffer.from(glbBytes);
    if (useR2) {
      const uploaded = await uploadBufferToR2(glbBuffer, glbKey, "model/gltf-binary");
      glbUrl = uploaded.publicUrl;
    } else {
      glbUrl = writeLocalMediaFile(glbKey, glbBuffer);
    }

    let thumbnailUrl: string | undefined;
    let thumbnailStorageKey: string | undefined;
    let thumbnailStorageProvider: "r2" | "local" | undefined;

    const thumbFile = formData.get("thumbnail");
    if (thumbFile instanceof File && thumbFile.size > 0) {
      const ext = ALLOWED_THUMB_MIME[thumbFile.type];
      if (!ext) {
        return NextResponse.json(
          { success: false, error: "Thumbnail harus berupa WebP, PNG, atau JPG." },
          { status: 400 },
        );
      }
      if (thumbFile.size > MAX_THUMB_BYTES) {
        return NextResponse.json(
          { success: false, error: "Ukuran thumbnail maksimal 2 MB." },
          { status: 400 },
        );
      }
      const thumbBuf = Buffer.from(await thumbFile.arrayBuffer());
      const thumbKey = `tryon-3d/${id}${ext}`;
      if (useR2) {
        const up = await uploadBufferToR2(thumbBuf, thumbKey, thumbFile.type);
        thumbnailUrl = up.publicUrl;
        thumbnailStorageKey = thumbKey;
        thumbnailStorageProvider = "r2";
      } else {
        thumbnailUrl = writeLocalMediaFile(thumbKey, thumbBuf);
        thumbnailStorageKey = thumbKey;
        thumbnailStorageProvider = "local";
      }
    }

    const now = new Date().toISOString();
    const record: TryOn3DModelRecord = {
      id,
      name: cleanName,
      shape,
      series,
      glbUrl,
      glbStorageKey: glbKey,
      glbStorageProvider: useR2 ? "r2" : "local",
      glbSizeBytes: glbBytes.byteLength,
      thumbnailUrl,
      thumbnailStorageKey,
      thumbnailStorageProvider,
      status: "draft",
      forgeVersion: contract.version,
      fitWidthRatio,
      offsetY,
      offsetZ,
      rotationDeg,
      isTinted,
      marketplaceSlug: marketplaceSlug || undefined,
      qa: {
        front: false,
        left: false,
        right: false,
      },
      createdAt: now,
      updatedAt: now,
    };

    const saved = await saveTryOn3DModel(record);

    await addAuditLog({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: "create",
      module: "tryon",
      targetId: saved.id,
      details: {
        name: saved.name,
        shape: saved.shape,
        forgeVersion: saved.forgeVersion,
        glbSizeBytes: saved.glbSizeBytes,
      },
    });

    revalidatePath("/try-on");

    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/tryon-models error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengunggah model 3D Try-On." },
      { status: 500 },
    );
  }
}

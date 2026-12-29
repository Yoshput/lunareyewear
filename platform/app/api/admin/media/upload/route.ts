import { NextResponse } from "next/server";
import path from "path";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import { isR2Configured, uploadBufferToR2 } from "@/lib/r2Client";
import { writeLocalMediaFile } from "@/lib/localMedia";
import { saveMediaFile, addAuditLog } from "@/lib/db/repository";
import { MediaFile } from "@/lib/db/types";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const altText = (formData.get("altText") as string) || "";
    const rawCategory = (formData.get("category") as string) || "general";
    const category =
      rawCategory
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "general";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file yang diunggah." },
        { status: 400 },
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Format file tidak diizinkan (${file.type}). Hanya JPG, PNG, WebP, GIF, dan SVG yang didukung.`,
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: "Ukuran file melebihi batas maksimum 10MB.",
        },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const originalName = file.name || "media";
    const ext = MIME_TO_EXT[file.type] || ".jpg";
    const cleanBase =
      path
        .basename(originalName, path.extname(originalName))
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "media";
    const uniqueFileName = `${cleanBase}-${Date.now()}${ext}`;
    const storageKey = `media/${category}/${uniqueFileName}`;

    let publicUrl = "";

    // 1. Primary: Upload to Cloudflare R2 if configured and local storage is not forced
    if (isR2Configured() && process.env.LUNAR_LOCAL_STORAGE !== "1") {
      const uploadResult = await uploadBufferToR2(buffer, storageKey, file.type);
      publicUrl = uploadResult.publicUrl;
    } else {
      // 2. Local isolated storage under LUNAR_MEDIA_DIR (never inside public/ or admin store)
      publicUrl = writeLocalMediaFile(storageKey, buffer);
    }

    const mediaId = `med-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const mediaRecord: MediaFile = {
      id: mediaId,
      name: originalName,
      url: publicUrl,
      filePath: storageKey,
      sizeBytes: file.size,
      mimeType: file.type,
      altText: altText || originalName,
      category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveMediaFile(mediaRecord);

    await addAuditLog({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: "upload",
      module: "media",
      targetId: saved.id,
      details: { filename: saved.name, url: saved.url, size: saved.sizeBytes },
    });

    return NextResponse.json({
      success: true,
      message: "File berhasil diunggah.",
      data: saved,
    });
  } catch (err: unknown) {
    console.error("Error in /api/admin/media/upload:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengunggah file media." },
      { status: 500 },
    );
  }
}

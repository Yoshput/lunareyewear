/**
 * app/api/upload-photo/route.ts
 *
 * Uploads photobooth composites to Cloudflare R2 when configured,
 * or to isolated local LUNAR_MEDIA_DIR storage in local mode.
 */

import { NextRequest, NextResponse } from "next/server";
import { uploadBufferToR2, isR2Configured } from "@/lib/r2Client";
import { writeLocalMediaFile } from "@/lib/localMedia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface UploadPayload {
  stripDataUrl: string;
  gifDataUrl?: string | null;
  photoId?: string;
  folder?: "photos" | "tryon-photos";
}

export async function POST(req: NextRequest) {
  try {
    const useR2 = isR2Configured() && process.env.LUNAR_LOCAL_STORAGE !== "1";

    const body: UploadPayload = await req.json();
    const { stripDataUrl, gifDataUrl, photoId, folder = "photos" } = body;
    const targetPrefix = folder === "tryon-photos" ? "tryon-photos" : "photos";

    if (!stripDataUrl && !gifDataUrl) {
      return NextResponse.json(
        { ok: false, error: "Parameter 'stripDataUrl' atau 'gifDataUrl' wajib diisi." },
        { status: 400 },
      );
    }

    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    let fullPhotoId =
      photoId || `lunar-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    fullPhotoId = fullPhotoId.replace(/[^a-zA-Z0-9/_-]/g, "");
    if (!/^\d{4}-\d{2}\//.test(fullPhotoId)) {
      fullPhotoId = `${currentYearMonth}/${fullPhotoId}`;
    }

    let stripResult: { key: string; publicUrl: string } | null = null;
    if (stripDataUrl && typeof stripDataUrl === "string") {
      const stripBase64 = stripDataUrl.replace(/^data:image\/\w+;base64,/, "");
      const stripBuffer = Buffer.from(stripBase64, "base64");
      const stripKey = `${targetPrefix}/${fullPhotoId}.jpg`;
      if (useR2) {
        stripResult = await uploadBufferToR2(stripBuffer, stripKey, "image/jpeg");
      } else {
        const localUrl = writeLocalMediaFile(stripKey, stripBuffer);
        stripResult = { key: stripKey, publicUrl: localUrl };
      }
    }

    let gifResult: { key: string; publicUrl: string } | null = null;
    if (gifDataUrl && typeof gifDataUrl === "string") {
      try {
        const gifBase64 = gifDataUrl.replace(/^data:image\/\w+;base64,/, "");
        const gifBuffer = Buffer.from(gifBase64, "base64");
        const gifKey = `${targetPrefix}/${fullPhotoId}.gif`;
        if (useR2) {
          gifResult = await uploadBufferToR2(gifBuffer, gifKey, "image/gif");
        } else {
          const localUrl = writeLocalMediaFile(gifKey, gifBuffer);
          gifResult = { key: gifKey, publicUrl: localUrl };
        }
      } catch (gifErr) {
        console.warn("Upload GIF gagal (melanjutkan tanpa GIF):", gifErr);
      }
    }

    const hostHeader = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    const proto = req.headers.get("x-forwarded-proto") || "http";
    const origin = hostHeader ? `${proto}://${hostHeader}` : "";
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || origin || "https://lunareyewear.com").replace(/\/+$/, "");

    const isCustomDomain =
      useR2 &&
      stripResult?.publicUrl &&
      !stripResult.publicUrl.includes(".r2.dev") &&
      !stripResult.publicUrl.includes("cloudflarestorage.com");

    const finalStripUrl = isCustomDomain
      ? stripResult!.publicUrl
      : `${siteUrl}/api/photo?id=${encodeURIComponent(fullPhotoId)}&type=jpg`;

    const finalGifUrl = gifResult
      ? isCustomDomain
        ? gifResult.publicUrl
        : `${siteUrl}/api/photo?id=${encodeURIComponent(fullPhotoId)}&type=gif`
      : null;

    const qrPageUrl = `${siteUrl}/download?id=${encodeURIComponent(fullPhotoId)}`;

    return NextResponse.json(
      {
        ok: true,
        photoId: fullPhotoId,
        month: currentYearMonth,
        stripKey: stripResult?.key || `${targetPrefix}/${fullPhotoId}.jpg`,
        gifKey: gifResult?.key || (gifDataUrl ? `${targetPrefix}/${fullPhotoId}.gif` : null),
        stripUrl: finalStripUrl,
        gifUrl: finalGifUrl,
        qrPageUrl,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
        },
      },
    );
  } catch (err: unknown) {
    const errorMsg =
      err instanceof Error ? err.message : "Terjadi kesalahan internal saat mengunggah foto.";
    console.error("Upload Photo Route Error:", err);
    return NextResponse.json(
      { ok: false, error: errorMsg },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

/**
 * app/api/photo/route.ts
 *
 * Serves photobooth photos from Cloudflare R2 or isolated local LUNAR_MEDIA_DIR.
 */

import { NextRequest, NextResponse } from "next/server";
import { getR2Client, R2_BUCKET_NAME, isR2Configured } from "@/lib/r2Client";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { readLocalMediaFile } from "@/lib/localMedia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");
    const id = searchParams.get("id");
    const type = searchParams.get("type") === "gif" ? "gif" : "jpg";

    let targetKey = key;
    if (!targetKey && id) {
      if (id.startsWith("photos/") || id.startsWith("tryon-photos/")) {
        targetKey = id.endsWith(`.${type}`) ? id : `${id}.${type}`;
      } else {
        targetKey = `photos/${id}.${type}`;
      }
    }

    if (!targetKey) {
      return new NextResponse("Parameter 'key' atau 'id' wajib disertakan.", {
        status: 400,
      });
    }

    const useR2 = isR2Configured() && process.env.LUNAR_LOCAL_STORAGE !== "1";

    if (!useR2) {
      const localFile =
        readLocalMediaFile(targetKey) ||
        (id ? readLocalMediaFile(`tryon-photos/${id}.${type}`) : null);
      if (!localFile) {
        return new NextResponse("Foto tidak ditemukan.", { status: 404 });
      }
      return new NextResponse(new Uint8Array(localFile.buffer), {
        status: 200,
        headers: {
          "Content-Type": localFile.mimeType,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    const s3 = getR2Client();
    const s3Res = await s3.send(
      new GetObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: targetKey,
      }),
    );

    if (!s3Res.Body) {
      return new NextResponse("Foto tidak ditemukan atau sudah expired.", {
        status: 404,
      });
    }

    const contentType =
      s3Res.ContentType || (targetKey.endsWith(".gif") ? "image/gif" : "image/jpeg");

    const bytes = await s3Res.Body.transformToByteArray();

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=604800, immutable",
      },
    });
  } catch (err: unknown) {
    const s3Error = err as { $metadata?: { httpStatusCode?: number }; name?: string };
    if (s3Error?.$metadata?.httpStatusCode === 404 || s3Error?.name === "NoSuchKey") {
      return new NextResponse("Foto tidak ditemukan.", { status: 404 });
    }
    console.error("Photo Proxy Error:", err);
    return new NextResponse("Gagal mengambil foto.", { status: 500 });
  }
}

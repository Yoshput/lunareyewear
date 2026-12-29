import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import { resolveSafeMediaPath } from "@/lib/localMedia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params;
  const resolved = resolveSafeMediaPath(segments || []);
  if (!resolved || !fs.existsSync(resolved.fullPath)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const stat = fs.statSync(resolved.fullPath);
    if (!stat.isFile()) {
      return new NextResponse("Not found", { status: 404 });
    }
    const bytes = fs.readFileSync(resolved.fullPath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": resolved.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}

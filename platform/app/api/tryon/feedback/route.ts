import { NextResponse } from "next/server";
import { recordTryOnCalibrationFeedback } from "@/lib/db/tryOnModelsRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lightweight per-IP rate limiter (zero PII stored, strictly numeric adjustment aggregates)
const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_MIN = 20;

function allowIp(ip: string): boolean {
  const now = Date.now();
  const bucket = RATE_LIMIT_MAP.get(ip);
  if (!bucket || now > bucket.resetAt) {
    if (RATE_LIMIT_MAP.size > 5000) RATE_LIMIT_MAP.clear();
    RATE_LIMIT_MAP.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (bucket.count >= MAX_PER_MIN) return false;
  bucket.count += 1;
  return true;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";

  if (!allowIp(ip)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  try {
    const body = await req.json();
    const modelId = typeof body?.modelId === "string" ? body.modelId.trim() : "";
    const scale = Number(body?.scale);
    const offsetY = Number(body?.offsetY);

    if (
      !modelId ||
      modelId.startsWith("local-") ||
      modelId.length > 80 ||
      !Number.isFinite(scale) ||
      scale < 0.7 ||
      scale > 1.4 ||
      !Number.isFinite(offsetY) ||
      offsetY < -50 ||
      offsetY > 50
    ) {
      return NextResponse.json({ ok: false, error: "Payload kalibrasi tidak valid." }, { status: 400 });
    }

    // Ignore no-op captures where user never adjusted size or height
    if (Math.abs(scale - 1) < 0.005 && Math.abs(offsetY) < 0.5) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    await recordTryOnCalibrationFeedback(modelId, scale, offsetY);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

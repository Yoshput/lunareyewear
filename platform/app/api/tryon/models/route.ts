import { NextResponse } from "next/server";
import { getTryOn3DModels, toLibraryFrame } from "@/lib/db/tryOnModelsRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getTryOn3DModels(true);
    return NextResponse.json(
      {
        success: true,
        data: items.map(toLibraryFrame),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (err) {
    console.error("GET /api/tryon/models error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat katalog 3D Try-On." },
      { status: 500 },
    );
  }
}

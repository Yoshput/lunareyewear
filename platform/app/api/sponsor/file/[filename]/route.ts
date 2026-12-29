import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getProposalsDir } from "@/lib/db/sponsorships";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename || "");

  if (!/^prop_[a-zA-Z0-9_-]+\.pdf$/.test(safeName)) {
    return NextResponse.json({ error: "Nama file tidak valid" }, { status: 400 });
  }

  const filePath = path.join(getProposalsDir(), safeName);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Berkas proposal tidak ditemukan" }, { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

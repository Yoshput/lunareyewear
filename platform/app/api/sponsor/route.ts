import { NextRequest, NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import { getClientIp } from "@/lib/auth/clientIp";
import { checkRateLimit } from "@/lib/auth/rateLimit";
import {
  SponsorshipItem,
  readSponsorships,
  writeSponsorships,
  syncToGoogleSheet,
  pruneExpiredSponsorships,
  deleteSponsorshipFile,
} from "@/lib/db/sponsorships";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET: Fetch all sponsorships (Admin CMS protected)
export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const skipAutoPrune = searchParams.get("skip_prune") === "true";

    // Auto-prune expired items whose event date has passed
    if (!skipAutoPrune) {
      await pruneExpiredSponsorships();
    }

    const items = await readSponsorships();
    // Return descending by creation date
    items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return NextResponse.json({ success: true, data: items });
  } catch (err) {
    console.error("Error in GET /api/sponsor:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat data proposal sponsorship" },
      { status: 500 }
    );
  }
}

// POST: Submit a new sponsorship proposal
export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`sponsor:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          success: false,
          error: "Terlalu banyak pengiriman proposal. Coba beberapa menit lagi.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json();

    const {
      nama,
      instansi,
      whatsapp,
      email,
      cabang,
      namaKegiatan,
      tanggalKegiatan,
      targetPeserta,
      resumeKegiatan,
      bentukSponsor,
      proposalUrl,
    } = body;

    if (!nama || !instansi || !whatsapp || !cabang || !namaKegiatan) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Kolom wajib belum lengkap: nama, instansi, whatsapp, cabang, dan nama kegiatan harus diisi.",
        },
        { status: 400 }
      );
    }

    const newItem: SponsorshipItem = {
      id: `SP-${Date.now().toString(36).toUpperCase()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`,
      nama: String(nama).trim().slice(0, 120),
      instansi: String(instansi).trim().slice(0, 160),
      whatsapp: String(whatsapp).trim().slice(0, 32),
      email: String(email || "").trim().slice(0, 160),
      cabang: String(cabang).trim().slice(0, 80),
      namaKegiatan: String(namaKegiatan).trim().slice(0, 180),
      tanggalKegiatan: String(tanggalKegiatan || "").trim().slice(0, 80),
      targetPeserta: String(targetPeserta || "").trim().slice(0, 80),
      resumeKegiatan: String(resumeKegiatan || "").trim().slice(0, 1500),
      bentukSponsor: Array.isArray(bentukSponsor)
        ? bentukSponsor.slice(0, 12).map((v) => String(v).trim().slice(0, 80))
        : [],
      proposalUrl: String(proposalUrl || "").trim().slice(0, 500),
      status: "Menunggu Review",
      createdAt: new Date().toISOString(),
    };

    const currentItems = await readSponsorships();
    currentItems.unshift(newItem);
    await writeSponsorships(currentItems);

    // Asynchronously sync to Google Sheets if configured
    syncToGoogleSheet(newItem).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Proposal berhasil diajukan",
      data: newItem,
    });
  } catch (err) {
    console.error("Error in POST /api/sponsor:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memproses pengajuan sponsor" },
      { status: 500 }
    );
  }
}

// PATCH: Update proposal status or internal notes (Admin CMS protected)
export async function PATCH(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { id, status, catatanInternal } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID proposal diperlukan" },
        { status: 400 }
      );
    }

    const items = await readSponsorships();
    const index = items.findIndex((i) => i.id === id);

    if (index === -1) {
      return NextResponse.json(
        { success: false, error: "Proposal tidak ditemukan" },
        { status: 404 }
      );
    }

    if (status) items[index].status = status;
    if (catatanInternal !== undefined)
      items[index].catatanInternal = catatanInternal;

    await writeSponsorships(items);

    return NextResponse.json({
      success: true,
      message: "Data proposal berhasil diperbarui",
      data: items[index],
    });
  } catch (err) {
    console.error("Error in PATCH /api/sponsor:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui status proposal" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a proposal record or prune expired proposals (Admin CMS protected)
export async function DELETE(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const id = searchParams.get("id");

    // Mode 1: Prune all expired proposals whose event date has passed
    if (action === "prune_expired") {
      const result = await pruneExpiredSponsorships();
      return NextResponse.json({
        success: true,
        message:
          result.removedCount > 0
            ? `Berhasil membersihkan ${result.removedCount} proposal kedaluwarsa & mengosongkan storage Cloudflare R2.`
            : "Semua proposal masih aktif, tidak ada proposal kedaluwarsa.",
        data: result,
      });
    }

    // Mode 2: Delete single proposal by ID
    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID proposal atau parameter action diperlukan" },
        { status: 400 }
      );
    }

    const items = await readSponsorships();
    const targetItem = items.find((i) => i.id === id);

    if (!targetItem) {
      return NextResponse.json(
        { success: false, error: "Proposal tidak ditemukan" },
        { status: 404 }
      );
    }

    // Delete uploaded PDF file from Cloudflare R2 bucket
    if (targetItem.proposalUrl) {
      await deleteSponsorshipFile(targetItem.proposalUrl);
    }

    const filtered = items.filter((i) => i.id !== id);
    await writeSponsorships(filtered);

    return NextResponse.json({
      success: true,
      message: "Proposal dan file PDF di Cloudflare R2 berhasil dihapus permanen",
    });
  } catch (err) {
    console.error("Error in DELETE /api/sponsor:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus proposal" },
      { status: 500 }
    );
  }
}

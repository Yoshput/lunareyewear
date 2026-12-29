/**
 * app/api/admin/antrian/route.ts
 *
 * Protected Admin CMS API for managing "Antrian Cek Mata" bookings,
 * searching, filtering by period (1d, 7d, 30d, all), city/cabang, and CSV export.
 */

import { csvCell } from "@/lib/analytics/csv";
import { NextRequest, NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  queryAntrianBookings,
  createAntrianBooking,
  updateAntrianBookingStatus,
  deleteAntrianBooking,
  validateAntrianPayload,
  AntrianStatus,
  AntrianSource,
} from "@/lib/db/antrianRepository";
import { AnalyticsDateFilter } from "@/lib/analytics/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const filter = (searchParams.get("filter") || "7d") as AnalyticsDateFilter | "all";
    const city = searchParams.get("city") || "all";
    const status = searchParams.get("status") || "all";
    const source = searchParams.get("source") || "all";
    const search = searchParams.get("search") || "";
    const isExport = searchParams.get("export") === "csv";

    const result = await queryAntrianBookings({
      filter,
      city,
      status,
      source,
      search,
    });

    if (isExport) {
      let csv =
        "Kode Antrian,Tanggal Dibuat,Nama Pelanggan,No WhatsApp,Kota,Cabang,Tanggal Kunjungan,Jam Kunjungan,Sumber,Status,Catatan\n";
      for (const b of result.bookings) {
        const cells = [b.queueCode, b.createdAt, b.customerName, b.customerPhone, b.city, b.branch,
          b.bookingDate, b.bookingTime, b.source, b.status, b.notes];
        csv += cells.map(value => '"' + csvCell(value) + '"').join(",") + "\n";
      }
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="antrian-cek-mata-${filter}.csv"`,
        },
      });
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal memuat antrian";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const validation = validateAntrianPayload(body);
    if (!validation.valid) {
      return NextResponse.json(
        { ok: false, error: validation.error },
        { status: 400 }
      );
    }

    const booking = await createAntrianBooking({
      branch: body.branch,
      city: body.city,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      bookingDate: body.bookingDate,
      bookingTime: body.bookingTime,
      source: (body.source as AntrianSource) || "website",
      status: (body.status as AntrianStatus) || "Menunggu",
      notes: body.notes,
    });

    return NextResponse.json({ ok: true, booking });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menambah antrian";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    if (!body.id || !body.status) {
      return NextResponse.json(
        { ok: false, error: "ID dan status wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await updateAntrianBookingStatus(
      body.id,
      body.status as AntrianStatus,
      body.notes
    );
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Data antrian tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, booking: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal mengubah status";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id") || "";
    if (!id) {
      const body = await req.json().catch(() => ({}));
      id = typeof body.id === "string" ? body.id : "";
    }
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "ID antrian wajib diisi" },
        { status: 400 }
      );
    }

    const deleted = await deleteAntrianBooking(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Data antrian tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menghapus antrian";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

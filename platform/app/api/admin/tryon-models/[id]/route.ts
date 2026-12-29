import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import { deleteObjectFromR2 } from "@/lib/r2Client";
import { deleteLocalMediaFile } from "@/lib/localMedia";
import { addAuditLog } from "@/lib/db/repository";
import {
  deleteTryOn3DModel,
  getTryOn3DModelById,
  isQAComplete,
  resetTryOnFeedback,
  saveTryOn3DModel,
  TRYON_3D_SHAPES,
  type TryOn3DShape,
} from "@/lib/db/tryOnModelsRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Number(Math.max(min, Math.min(max, n)).toFixed(4));
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await getTryOn3DModelById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Model 3D tidak ditemukan." },
        { status: 404 },
      );
    }

    const body = await req.json();

    if (body.resetFeedback === true) {
      await resetTryOnFeedback(id);
      return NextResponse.json({ success: true, data: existing, feedbackReset: true });
    }

    const nextShape: TryOn3DShape =
      typeof body.shape === "string" && (TRYON_3D_SHAPES as readonly string[]).includes(body.shape)
        ? (body.shape as TryOn3DShape)
        : existing.shape;

    const nextQA = body.qa && typeof body.qa === "object"
      ? {
          front: Boolean(body.qa.front),
          left: Boolean(body.qa.left),
          right: Boolean(body.qa.right),
          maxErrorPx:
            body.qa.maxErrorPx !== undefined && body.qa.maxErrorPx !== ""
              ? clampNum(body.qa.maxErrorPx, 0, 100, existing.qa.maxErrorPx ?? 0)
              : existing.qa.maxErrorPx,
          notes: typeof body.qa.notes === "string" ? body.qa.notes.trim().slice(0, 200) : existing.qa.notes,
          checkedAt: new Date().toISOString(),
        }
      : existing.qa;

    let nextStatus = existing.status;
    if (body.status === "draft" || body.status === "published") {
      if (body.status === "published" && !isQAComplete(nextQA)) {
        return NextResponse.json(
          {
            success: false,
            error: "Selesaikan checklist QA 3-arah (Depan 0°, Kiri -30°, Kanan +30°) sebelum Publish.",
          },
          { status: 400 },
        );
      }
      nextStatus = body.status;
    }

    const updated = await saveTryOn3DModel({
      ...existing,
      name: typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 64) : existing.name,
      shape: nextShape,
      series: typeof body.series === "string" && body.series.trim() ? body.series.trim().slice(0, 48) : existing.series,
      marketplaceSlug:
        typeof body.marketplaceSlug === "string"
          ? body.marketplaceSlug.trim().slice(0, 80) || undefined
          : existing.marketplaceSlug,
      fitWidthRatio:
        body.fitWidthRatio !== undefined
          ? clampNum(body.fitWidthRatio, 1.15, 2.1, existing.fitWidthRatio)
          : existing.fitWidthRatio,
      offsetY:
        body.offsetY !== undefined
          ? clampNum(body.offsetY, -50, 50, existing.offsetY)
          : existing.offsetY,
      offsetZ:
        body.offsetZ !== undefined
          ? clampNum(body.offsetZ, -0.05, 0.05, existing.offsetZ)
          : existing.offsetZ,
      rotationDeg:
        body.rotationDeg !== undefined
          ? clampNum(body.rotationDeg, -20, 20, existing.rotationDeg)
          : existing.rotationDeg,
      isTinted: typeof body.isTinted === "boolean" ? body.isTinted : existing.isTinted,
      qa: nextQA,
      status: nextStatus,
    });

    await addAuditLog({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action:
        existing.status !== updated.status
          ? updated.status === "published"
            ? "publish"
            : "unpublish"
          : "update",
      module: "tryon",
      targetId: updated.id,
      details: {
        name: updated.name,
        status: updated.status,
        fitWidthRatio: updated.fitWidthRatio,
        offsetY: updated.offsetY,
      },
    });

    revalidatePath("/try-on");

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error("PATCH /api/admin/tryon-models/[id] error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan perubahan model 3D." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const removed = await deleteTryOn3DModel(id);
    if (!removed) {
      return NextResponse.json(
        { success: false, error: "Model 3D tidak ditemukan." },
        { status: 404 },
      );
    }

    if (removed.glbStorageProvider === "r2") {
      await deleteObjectFromR2(removed.glbStorageKey);
    } else {
      deleteLocalMediaFile(removed.glbStorageKey);
    }

    if (removed.thumbnailStorageKey) {
      if (removed.thumbnailStorageProvider === "r2") {
        await deleteObjectFromR2(removed.thumbnailStorageKey);
      } else {
        deleteLocalMediaFile(removed.thumbnailStorageKey);
      }
    }

    await resetTryOnFeedback(id);

    await addAuditLog({
      userId: auth.user.id,
      userEmail: auth.user.email,
      action: "delete",
      module: "tryon",
      targetId: id,
      details: { name: removed.name },
    });

    revalidatePath("/try-on");

    return NextResponse.json({ success: true, message: "Model 3D berhasil dihapus." });
  } catch (err) {
    console.error("DELETE /api/admin/tryon-models/[id] error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus model 3D." },
      { status: 500 },
    );
  }
}

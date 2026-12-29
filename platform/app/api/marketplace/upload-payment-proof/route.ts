import { NextResponse } from "next/server";
import { storeFile } from "@/lib/marketplace/privateFiles";
import { getMarketplaceOrderByToken } from "@/lib/marketplace/repository";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const orderCode = formData.get("orderCode") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file bukti transfer yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format bukti transfer tidak didukung. Harap unggah foto (JPG, PNG, WebP) atau PDF.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Ukuran file bukti transfer maksimal 10MB." },
        { status: 400 }
      );
    }

    const token = String(formData.get("token") || "");
    const order = orderCode && token && await getMarketplaceOrderByToken(orderCode,token);
    if (!order || order.orderStatus !== "WAITING_PAYMENT") return NextResponse.json({success:false,error:"Pesanan tidak tersedia."},{status:403});
    const saved = await storeFile(file,"proof",order.orderCode);
    return NextResponse.json({success:true,url:saved.fileUrl});
  } catch {
    return NextResponse.json({success:false,error:"Berkas tidak dapat disimpan secara privat. Periksa format atau hubungi CS."},{status:422});
  }
}

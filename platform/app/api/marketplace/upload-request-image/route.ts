import { NextResponse } from "next/server";
import { storeFile } from "@/lib/marketplace/privateFiles";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format file tidak didukung. Harap unggah foto dengan format JPG, PNG, atau WebP.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Ukuran foto maksimal 8MB." },
        { status: 400 }
      );
    }

    const saved = await storeFile(file,"reference");
    return NextResponse.json({success:true,url:saved.fileUrl});
  } catch {
    return NextResponse.json({success:false,error:"Berkas tidak dapat disimpan secara privat. Periksa format atau hubungi CS."},{status:422});
  }
}

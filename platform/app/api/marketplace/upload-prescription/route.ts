import { NextResponse } from "next/server";
import { storeFile } from "@/lib/marketplace/privateFiles";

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

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file resep yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format resep tidak didukung. Harap unggah foto (JPG, PNG, WebP) atau dokumen PDF resep dokter.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Ukuran file resep maksimal 10MB." },
        { status: 400 }
      );
    }

    const saved = await storeFile(file,"rx");
    return NextResponse.json({success:true,file:saved});
  } catch {
    return NextResponse.json({success:false,error:"Berkas tidak dapat disimpan secara privat. Periksa format atau hubungi CS."},{status:422});
  }
}

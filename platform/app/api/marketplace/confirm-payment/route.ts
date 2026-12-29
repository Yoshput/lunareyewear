import { NextRequest, NextResponse } from "next/server";
import { transaction } from "@/lib/marketplace/commerce";
import { validFile } from "@/lib/marketplace/privateFiles";
import { getMarketplaceSettings } from "@/lib/marketplace/repository";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderCode, token, paymentProofUrl, qrisReference } = body;

    if (!orderCode) {
      return NextResponse.json(
        { success: false, error: "Kode pesanan tidak ditemukan." },
        { status: 400 }
      );
    }

    if (!token || !await validFile(paymentProofUrl,"proof",orderCode)) {
      return NextResponse.json({success:false,error:"Bukti tidak valid."},{status:403});
    }
    const order = await transaction(({orders}) => {
      const match = orders.find(o=>o.orderCode===orderCode && o.trackingToken===token);
      if (!match || match.orderStatus!=="WAITING_PAYMENT" || match.paymentStatus==="PAID") return null;
      match.paymentProofUrl=paymentProofUrl;
      match.qrisReference=qrisReference || match.qrisReference;
      match.paymentStatus="PENDING";
      match.updatedAt=new Date().toISOString();
      return match;
    });
    if (!order) return NextResponse.json({success:false,error:"Pesanan tidak tersedia."},{status:403});
    const settings = await getMarketplaceSettings();

    const csNumber = settings.csWhatsappNumber || "6285258687315";
    const waText = encodeURIComponent(
      `Halo CS Lunar Eyewear, saya sudah melakukan pembayaran untuk pesanan:\n\n` +
      `*Kode Pesanan:* ${order.orderCode}\n` +
      `*Nama Pemesan:* ${order.customer.fullName}\n` +
      `*Total Tagihan:* Rp ${order.grandTotal.toLocaleString("id-ID")}\n` +
      `*Metode:* ${order.paymentMethod === "BCA_TRANSFER" ? "Transfer Bank BCA" : "QRIS Statis"}\n\n` +
      `Mohon dibantu verifikasi pembayarannya ya. Terima kasih!`
    );
    const whatsappUrl = `https://wa.me/${csNumber}?text=${waText}`;

    return NextResponse.json({
      success: true,
      whatsappUrl,
    });
  } catch (err: any) {
    console.error("Error confirming payment:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal mengonfirmasi pembayaran." },
      { status: 500 }
    );
  }
}

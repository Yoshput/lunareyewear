import { NextRequest, NextResponse } from "next/server";
import { getMarketplaceOrderByToken, getMarketplaceOrderByCode, getMarketplaceSettings } from "@/lib/marketplace/repository";

export async function POST(req: NextRequest) {
  try {
    const {query, token, phone} = await req.json();
    const code = String(query || "").trim().toUpperCase();
    const norm = (s:string) => String(s || "").replace(/\D/g,"").replace(/^0/,"62");
    let order = null;
    if (token) order = await getMarketplaceOrderByToken(code,token);
    else if (code && norm(phone).length>=9) {
      const match = await getMarketplaceOrderByCode(code);
      if (match && norm(match.customer.phone)===norm(phone)) order = match;
    }
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: "Periksa kode pesanan dan nomor WhatsApp atau gunakan tautan dari CS.",
        },
        { status: 404 }
      );
    }

    const settings = await getMarketplaceSettings();

    // Mask phone number for privacy e.g. 62812****7890
    const rawPhone = order.customer.phone || "";
    const maskedPhone =
      rawPhone.length > 6
        ? `${rawPhone.slice(0, 4)}****${rawPhone.slice(-4)}`
        : rawPhone;

    // Sanitize order for public tracking (hide exact private customer full details, keep tracking essentials)
    const sanitizedOrder = {
      orderCode: order.orderCode,
      status: order.orderStatus,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      totalAmount: order.grandTotal,
      shippingCourier: order.courierName,
      shippingService: order.courierService,
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
      customerName: order.customer.fullName,
      customerWhatsappMasked: maskedPhone,
      city: order.customer.city,
      province: order.customer.province,
      items: order.items.map((item) => ({
        productName: item.productName,
        variantColor: item.variantColor,
        quantity: item.quantity,
        lensOptionName: item.lensOptionName,
        price: item.unitPrice,
        lensPrice: item.lensPrice,
        image: item.productImage,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    return NextResponse.json({
      success: true,
      order: sanitizedOrder,
      csWhatsappNumber: settings.csWhatsappNumber || "6285258687315",
    });
  } catch (err: any) {
    console.error("Error in tracking order:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal melacak pesanan." },
      { status: 500 }
    );
  }
}

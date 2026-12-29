import { randomUUID } from "node:crypto";
import { placeOrder, commerce, StockConflict } from "@/lib/marketplace/commerce";
import { quote } from "@/lib/marketplace/pricing";
import { validFile } from "@/lib/marketplace/privateFiles";
import { NextRequest, NextResponse } from "next/server";
import {

  getAllLensOptions,
  getMarketplaceSettings,

} from "@/lib/marketplace/repository";
import {
  MarketplaceOrder,
  MarketplaceOrderItem,
  CustomerShippingAddress,
  PaymentMethod,
} from "@/lib/marketplace/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customer,
      items,
      courierId, checkoutId, expectedTotal,
      paymentMethod = "QRIS",
      voucherCode,
    } = body;

    // 1. Validate Customer Address
    if (!customer || typeof customer !== "object") {
      return NextResponse.json(
        { success: false, error: "Data pengiriman tidak valid." },
        { status: 400 }
      );
    }

    const {
      fullName,
      phone,
      email,
      province,
      city,
      district,
      subdistrict,
      postalCode,
      fullAddress,
      notes,
      latitude,
      longitude,
      mapsUrl,
    } = customer;

    if (!fullName?.trim() || !phone?.trim() || !province?.trim() || !city?.trim() || !district?.trim() || !fullAddress?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Harap lengkapi Nama, No. WhatsApp, Provinsi, Kota/Kabupaten, Kecamatan, dan Alamat Lengkap.",
        },
        { status: 400 }
      );
    }

    let cleanPhone = phone.trim().replace(/[^0-9]/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "62" + cleanPhone.slice(1);
    }

    // 2. Validate Items
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Keranjang belanja masih kosong." },
        { status: 400 }
      );
    }

    const invalid = (error:string) => NextResponse.json({success:false,error},{status:400});
    if (typeof checkoutId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(checkoutId) || !["QRIS","BCA_TRANSFER"].includes(paymentMethod))
      return invalid("Periksa metode pembayaran dan ulangi checkout.");
    const response = (o:MarketplaceOrder) => NextResponse.json({success:true,orderCode:o.orderCode,
      paymentUrl:"/marketplace/pembayaran/"+o.orderCode+"?token="+o.trackingToken});
    const state = await commerce();
    const existing = state.orders.find(o=>o.checkoutId===checkoutId);
    if (existing) return response(existing);
    const lensOptions = await getAllLensOptions();
    const settings = await getMarketplaceSettings();

    let calculatedSubtotal = 0;
    const verifiedOrderItems: MarketplaceOrderItem[] = [];


    // 3. Server-Side Price & Stock Verification
    for (const item of items) {
      const product = state.products.find(p=>p.id===item.productId && p.isMarketplaceEligible);
      if (!product) {
        return NextResponse.json(
          { success: false, error: `Produk dengan ID ${item.productId} tidak ditemukan.` },
          { status: 400 }
        );
      }

      const variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant?.isActive) {
        return NextResponse.json(
          {
            success: false,
            error: `Varian warna ${item.variantColor || ""} untuk ${product.name} tidak ditemukan.`,
          },
          { status: 400 }
        );
      }

      const requestedQty = item.quantity;
      if (!Number.isSafeInteger(requestedQty) || requestedQty < 1) return invalid("Jumlah tidak valid.");
      if (variant.stock < requestedQty) {
        return NextResponse.json(
          {
            success: false,
            error: `Stok tidak mencukupi untuk ${product.name} (${variant.colorName}). Tersedia: ${variant.stock} unit.`,
          },
          { status: 400 }
        );
      }

      // Verified unit frame price
      const unitPrice =
        typeof product.promotionalPrice === "number" && product.promotionalPrice > 0
          ? product.promotionalPrice
          : product.basePrice;

      // Verified lens price
      let lensPrice = 0;
      let verifiedLensName: string | undefined = undefined;

      const withLens = !!item.lensOptionId && item.lensOptionId !== "lens-frame-only";
      if (withLens) {
        const lens = lensOptions.find(l=>l.id===item.lensOptionId && l.isActive && l.type!=="frame_only");
        if (!lens) return invalid("Pilihan lensa tidak tersedia.");
        lensPrice = lens.price;
        verifiedLensName = lens.name;
        const manual = item.manualPrescription;
        if (item.prescriptionType==="upload") {
          if (!await validFile(item.prescriptionFile?.fileUrl,"rx")) return invalid("Unggah resep yang valid.");
        } else if (item.prescriptionType!=="manual" || !manual?.odSph?.trim() || !manual.osSph?.trim() || !manual.pd?.trim()
          || (manual.odCyl?.trim() && !manual.odAxis?.trim()) || (manual.osCyl?.trim() && !manual.osAxis?.trim()))
          return invalid("Lengkapi resep terlebih dahulu.");
      }

      const itemTotal = (unitPrice + lensPrice) * requestedQty;
      calculatedSubtotal += itemTotal;

      verifiedOrderItems.push({
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderId: "", // filled after order code creation
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        productImage: variant.image || product.coverImage,
        variantId: variant.id,
        variantColor: variant.colorName,
        variantSku: variant.variantSku,
        unitPrice,
        lensOptionId: item.lensOptionId || undefined,
        lensOptionName: verifiedLensName,
        lensPrice,
        quantity: requestedQty,
        totalPrice: itemTotal,
        prescriptionType: withLens ? item.prescriptionType : "none",
        manualPrescription: withLens && item.prescriptionType==="manual" ? item.manualPrescription : undefined,
        prescriptionFile: withLens && item.prescriptionType==="upload" ? item.prescriptionFile : undefined,
      });

    }

    const q = quote(customer,courierId,calculatedSubtotal,voucherCode || "",settings.freeShippingThreshold ?? 500000);
    if (q.selectedCourier.id !== courierId || (voucherCode && !q.voucher)) return invalid("Periksa kurir atau voucher.");
    if (q.grandTotal !== expectedTotal) return invalid("Total berubah. Periksa ulang harga produk dan ongkir sebelum melanjutkan.");
    const {grandTotal,finalShipping:shippingCost,voucherDiscount:discount} = q;

    // 6. Generate Unique Order Code e.g. ISY-261123-B84F
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const randomHex = randomUUID().slice(0,8).toUpperCase();
    const orderCode = `ISY-${yy}${mm}${dd}-${randomHex}`;
    const orderId = `ord-${Date.now()}-${randomHex.toLowerCase()}`;
    const trackingToken = randomUUID();

    // Set orderId in items
    for (const item of verifiedOrderItems) {
      item.orderId = orderId;
    }

    const shippingAddress: CustomerShippingAddress = {
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: email?.trim() || undefined,
      province: province.trim(),
      city: city.trim(),
      district: district.trim(),
      subdistrict: subdistrict?.trim() || undefined,
      postalCode: postalCode?.trim() || "",
      fullAddress: fullAddress.trim(),
      notes: notes?.trim() || undefined,
      latitude: typeof latitude === "number" ? latitude : undefined,
      longitude: typeof longitude === "number" ? longitude : undefined,
      mapsUrl: mapsUrl || (latitude && longitude ? `https://maps.google.com/?q=${latitude},${longitude}` : undefined),
    };

    const newOrder: MarketplaceOrder = {
      id: orderId,
      checkoutId,
      orderCode,
      trackingToken,
      customer: shippingAddress,
      items: verifiedOrderItems,
      subtotal: calculatedSubtotal,
      discount,
      shippingCost,
      courierName: q.selectedCourier.name,
      courierService: q.selectedCourier.service,
      voucherCode:q.voucher?.code,
      grandTotal,
      orderStatus: "WAITING_PAYMENT",
      paymentMethod: (paymentMethod as PaymentMethod) || "QRIS",
      paymentStatus: "PENDING",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    return response(await placeOrder(newOrder));
  } catch (err: any) {
    if (err instanceof StockConflict) {
      return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    console.error("Error creating marketplace order:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan pesanan. Periksa stok atau hubungi CS sebelum mencoba lagi." },
      { status: 500 }
    );
  }
}

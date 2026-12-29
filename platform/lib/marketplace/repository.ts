import { readStore, writeStore } from "@/lib/db/storage";
import { publicCatalogItem } from "@/lib/catalog";
import { addAuditLog } from "@/lib/db/repository";

import {
  MarketplaceProduct,
  MarketplaceVariant,
  LensOption,
  MarketplaceSettings,
  MarketplaceOrder,
  FrameRequest,
  InventoryLedgerEntry,
} from "./types";
import { commerce, transaction, adjustOrderStock } from "./commerce";

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

// =============================================================================
// DEFAULT APPROVED LENS CATALOG
// =============================================================================
export const DEFAULT_LENS_OPTIONS: LensOption[] = [
  {
    id: "lens-frame-only",
    name: "Frame Saja",
    type: "frame_only",
    description: "Frame saja tanpa pasang lensa resep.",
    price: 0,
    features: ["Frame standar pabrik"],
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "lens-std-crmc",
    name: "Lensa Standar - CRMC",
    type: "single_vision",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa standar anti radiasi 30%. Harga sudah termasuk paket lengkap hingga Mata Minus dan Silinder.",
    price: 90000,
    features: [
      "Anti radiasi standar 30%",
      "Mata Normal: Rp70.000 • Minus/Plus: Rp80.000",
      "Silinder: Rp85.000 • Minus & Silinder: Rp90.000",
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "lens-std-blueray",
    name: "Lensa Standar - Blueray",
    type: "blueray",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa anti radiasi 95% + sinar biru, sangat baik dipakai sehari-hari untuk yang sering di depan komputer atau HP.",
    price: 170000,
    features: [
      "Anti radiasi 95% + filter sinar biru",
      "Mata Normal: Rp150.000 • Minus/Plus: Rp160.000",
      "Silinder: Rp165.000 • Minus & Silinder: Rp170.000",
    ],
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "lens-std-photokromik",
    name: "Lensa Standar - Photokromik",
    type: "photochromic",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa anti radiasi anti UV: dapat berubah menjadi HITAM secara otomatis jika terkena sinar matahari dan kembali jernih di dalam ruangan.",
    price: 195000,
    features: [
      "Anti radiasi UV & berubah gelap otomatis",
      "Mata Normal: Rp175.000 • Minus: Rp185.000 • Plus: Rp225.000",
      "Silinder: Rp190.000 • Minus & Silinder: Rp195.000",
    ],
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "lens-std-photobrown",
    name: "Lensa Standar - Photobrown",
    type: "photochromic",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa anti radiasi anti UV yang dapat berubah menjadi COKLAT secara otomatis saat terkena sinar matahari.",
    price: 215000,
    features: [
      "Anti radiasi UV & berubah coklat otomatis",
      "Mata Normal: Rp195.000 • Minus: Rp205.000",
      "Silinder: Rp210.000 • Minus & Silinder: Rp215.000",
    ],
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "lens-std-bluekromik",
    name: "Lensa Standar - Bluekromik",
    type: "blueray",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Gabungan antara lensa BLUERAY dan PHOTOKROMIK untuk perlindungan layar digital sekaligus sinar matahari.",
    price: 290000,
    features: [
      "2-in-1 Filter Blueray + Photokromik",
      "Mata Normal: Rp270.000 • Minus: Rp280.000 • Plus: Rp330.000",
      "Silinder: Rp285.000 • Minus & Silinder: Rp290.000",
    ],
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "lens-std-bluekromik-drive",
    name: "Lensa Standar - Bluekromik Drive",
    type: "blueray",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Gabungan antara lensa BLUERAY dan PHOTOKROMIK serta teknologi DRIVE anti silau lampu kendaraan.",
    price: 360000,
    features: [
      "Filter Blueray + Photokromik + Anti Silau Drive",
      "Mata Normal: Rp320.000 • Minus: Rp340.000 • Plus: Rp460.000",
      "Silinder: Rp350.000 • Minus & Silinder: Rp360.000",
    ],
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "lens-prem-hoya-crmc",
    name: "CRMC - PREMIUM - HOYA",
    type: "single_vision",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV 1.56 HVP XP UV-420 dengan lapisan jernih, tahan gores, dan proteksi UV-420.",
    price: 350000,
    features: [
      "Seri: FSV 1.56 HVP XP UV-420 (ST)",
      "Sph: +2.00 s/d -6.00 | +2.25 s/d +4.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 8,
  },
  {
    id: "lens-prem-hoya-blueray",
    name: "Blueray - PREMIUM - HOYA",
    type: "blueray",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV 1.55 HVP BP dengan proteksi Blue Control untuk kenyamanan kerja di depan layar.",
    price: 400000,
    features: [
      "Seri: FSV 1.55 HVP BP (ST)",
      "Sph: +2.00 s/d -6.00 | +2.25 s/d +4.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 9,
  },
  {
    id: "lens-prem-hoya-photochromic",
    name: "PHOTOCHROMIC - PREMIUM - HOYA",
    type: "photochromic",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV 1.56 Asp HVP XP UV-420 Photogrey desain aspheris tipis & adaptif terhadap cahaya matahari.",
    price: 590000,
    features: [
      "Seri: FSV 1.56 Asp HVP XP UV-420 Photogrey (ST)",
      "Sph: Plano s/d -6.00 | -6.25 s/d -8.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 10,
  },
  {
    id: "lens-prem-hoya-bluechromic",
    name: "BLUECHROMIC - PREMIUM - HOYA",
    type: "blueray",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV Asp 1.56 HVP SPF-BLUE XP UV-420 Photogrey kombinasi perlindungan sinar biru dan photogrey.",
    price: 690000,
    features: [
      "Seri: FSV Asp 1.56 HVP SPF-BLUE XP UV-420 Photogrey (ST)",
      "Sph: +2.00 s/d -6.00 | +2.25 s/d +4.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 11,
  },
];

// =============================================================================
// DEFAULT MARKETPLACE SETTINGS
// =============================================================================
export const DEFAULT_MARKETPLACE_SETTINGS: MarketplaceSettings = {
  qrisImageUrl: "/marketplace/qris-lunar.svg",
  qrisMerchantName: "Lunar Eyewear",
  bcaAccountNumber: "0462207903",
  bcaAccountName: "ERLINA SETIANI",
  csWhatsappNumber: "6285258687315",
  paymentTimeoutHours: 24,
  shippingMode: "manual",
  manualShippingFee: 15000,
  freeShippingThreshold: 500000,
  supportedCouriers: [
    {
      id: "jne",
      name: "JNE Express",
      services: ["Reguler (2-3 hari kerja)", "YES - Yakin Esok Sampai (1 hari)"],
    },
  ],
  updatedAt: new Date().toISOString(),
  updatedBy: "System",
};

// =============================================================================
// REPOSITORY METHODS: PRODUCTS
// =============================================================================

export interface ProductFilterOptions {
  includeHidden?: boolean;
  shape?: string;
  material?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  search?: string;
  sortBy?: "latest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  limit?: number;
}

export async function getMarketplaceProducts(
  options?: ProductFilterOptions
): Promise<{ products: MarketplaceProduct[]; total: number }> {
  let list = (await commerce()).products;
  if (!options?.includeHidden) list = list.filter(p => p.isMarketplaceEligible);

  // Shape filter
  if (options?.shape && options.shape !== "all") {
    const qShape = options.shape.toLowerCase();
    list = list.filter((p) => p.shape.toLowerCase().includes(qShape));
  }

  // Material filter
  if (options?.material && options.material !== "all") {
    const qMat = options.material.toLowerCase();
    list = list.filter((p) => (p.material || "").toLowerCase().includes(qMat));
  }

  // Color filter
  if (options?.color && options.color !== "all") {
    const qCol = options.color.toLowerCase();
    list = list.filter((p) =>
      p.colors.some((c) => c.name.toLowerCase().includes(qCol))
    );
  }

  // Price range filter
  if (options?.minPrice !== undefined && options.minPrice > 0) {
    list = list.filter((p) => (p.promotionalPrice || p.basePrice) >= options.minPrice!);
  }
  if (options?.maxPrice !== undefined && options.maxPrice > 0) {
    list = list.filter((p) => (p.promotionalPrice || p.basePrice) <= options.maxPrice!);
  }

  // In-stock only filter
  if (options?.inStockOnly) {
    list = list.filter((p) => p.totalStock > 0);
  }

  // Search keyword filter
  if (options?.search && options.search.trim() !== "") {
    const q = options.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shape.toLowerCase().includes(q) ||
        (p.collectionName && p.collectionName.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
    );
  }

  // Sort
  if (options?.sortBy === "price_asc") {
    list.sort((a, b) => (a.promotionalPrice || a.basePrice) - (b.promotionalPrice || b.basePrice));
  } else if (options?.sortBy === "price_desc") {
    list.sort((a, b) => (b.promotionalPrice || b.basePrice) - (a.promotionalPrice || a.basePrice));
  } else if (options?.sortBy === "popular") {
    list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  } else {
    // Default latest
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const total = list.length;

  // Pagination
  if (options?.page && options?.limit) {
    const start = (options.page - 1) * options.limit;
    list = list.slice(start, start + options.limit);
  }

  return { products: list.map(publicCatalogItem), total };
}

export async function getMarketplaceProductBySlug(
  slug: string
): Promise<MarketplaceProduct | null> {
  const list = (await commerce()).products.filter(p => p.isMarketplaceEligible);
  const cleanSlug = slugify(slug);
  const product = list.find(
    (p) =>
      p.slug === cleanSlug ||
      slugify(p.name) === cleanSlug ||
      p.id.toLowerCase() === slug.toLowerCase()
  );
  return product ? publicCatalogItem(product) : null;
}

export async function getMarketplaceProductById(
  id: string
): Promise<MarketplaceProduct | null> {
  const list = (await commerce()).products.filter(p => p.isMarketplaceEligible);
  const product = list.find((p) => p.id === id);
  return product ? publicCatalogItem(product) : null;
}

export async function getFeaturedMarketplaceProducts(
  limit: number = 4
): Promise<MarketplaceProduct[]> {
  const { products } = await getMarketplaceProducts();
  const featured = products.filter((p) => p.isFeatured);
  return featured.length > 0 ? featured.slice(0, limit) : products.slice(0, limit);
}

export async function getNewArrivalProducts(
  limit: number = 8
): Promise<MarketplaceProduct[]> {
  const { products } = await getMarketplaceProducts({ sortBy: "latest" });
  return products.slice(0, limit);
}

export async function getLensOptions(): Promise<LensOption[]> {
  const options = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  return options.filter((l) => l.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getMarketplaceSettings(): Promise<MarketplaceSettings> {
  return await readStore<MarketplaceSettings>(
    "marketplace_settings",
    DEFAULT_MARKETPLACE_SETTINGS
  );
}

export async function saveMarketplaceSettings(
  settings: MarketplaceSettings
): Promise<MarketplaceSettings> {
  settings.updatedAt = new Date().toISOString();
  await writeStore("marketplace_settings", settings);
  return settings;
}

// =============================================================================
// ORDERS AND FRAME REQUESTS STORE
// =============================================================================

export async function getMarketplaceOrders(): Promise<MarketplaceOrder[]> {
  return (await commerce()).orders;
}

export async function getMarketplaceOrderByCode(
  orderCode: string
): Promise<MarketplaceOrder | null> {
  const orders = await getMarketplaceOrders();
  const clean = orderCode.toUpperCase().trim();
  return orders.find((o) => o.orderCode.toUpperCase() === clean) || null;
}

export async function getMarketplaceOrderByToken(
  orderCode: string,
  token: string
): Promise<MarketplaceOrder | null> {
  const order = await getMarketplaceOrderByCode(orderCode);
  if (!order) return null;
  if (token && order.trackingToken === token.trim()) return order;
  return null;
}

export async function getFrameRequests(): Promise<FrameRequest[]> {
  return await readStore<FrameRequest[]>("marketplace_frame_requests", []);
}

export async function saveFrameRequest(
  request: FrameRequest
): Promise<FrameRequest> {
  const requests = await getFrameRequests();
  const idx = requests.findIndex((r) => r.id === request.id);
  request.updatedAt = new Date().toISOString();

  if (idx >= 0) {
    requests[idx] = { ...requests[idx], ...request };
  } else {
    request.createdAt = new Date().toISOString();
    requests.unshift(request);
  }

  await writeStore("marketplace_frame_requests", requests);
  return request;
}

// =============================================================================
// ADMIN OPERATIONS: PRODUCTS, VARIANTS, STOCK, LENSES & AUDIT
// =============================================================================

export interface ActorInfo {
  userId?: string;
  userName?: string;
  userEmail: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function saveMarketplaceProduct(
  product: MarketplaceProduct,
  actor?: ActorInfo
): Promise<MarketplaceProduct> {
  const isNew = await transaction(({products,orders}) => {
    const idx = products.findIndex(p=>p.id===product.id);
    if (!product.id || !product.variants?.length || !Number.isSafeInteger(product.basePrice) || product.basePrice<=0 ||
        product.variants.some(v=>!v.id || !Number.isSafeInteger(v.stock) || v.stock<0) ||
        new Set(product.variants.map(v=>v.id)).size!==product.variants.length)
      throw Error("Harga atau varian tidak valid.");
    if (products.some(p=>p.id!==product.id && (p.sku===product.sku || p.slug===product.slug))) throw Error("SKU atau slug sudah digunakan.");
    if (idx>=0 && products[idx].updatedAt !== product.updatedAt) throw Error("Data berubah. Muat ulang sebelum menyimpan.");
    if (orders.some(o=>!["CANCELLED","COMPLETED"].includes(o.orderStatus) && o.items.some(i=>i.productId===product.id && !product.variants.some(v=>v.id===i.variantId))))
      throw Error("Varian masih dipakai pesanan aktif.");
    const now = new Date().toISOString();
    const updated = {...product, updatedAt:now, totalStock:product.variants.reduce((n,v)=>n+v.stock,0)};
    if (idx<0) products.unshift({...updated,createdAt:now});
    else products[idx] = {...products[idx],...updated};
    return {created:idx<0,saved:idx<0?products[0]:products[idx]};
  });
  product = isNew.saved;

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: isNew.created ? "create" : "update",
      module: "marketplace",
      targetId: product.id,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        productName: product.name,
        sku: product.sku,
        basePrice: product.basePrice,
        promotionalPrice: product.promotionalPrice,
        totalStock: product.totalStock,
        variantsCount: product.variants?.length || 0,
      },
    });
  }

  return product;
}

export async function deleteMarketplaceProduct(
  productId: string,
  actor?: ActorInfo
): Promise<boolean> {
  const target = await transaction(state => {
    if (state.orders.some(o=>!["COMPLETED","CANCELLED"].includes(o.orderStatus) && o.items.some(i=>i.productId===productId)))
      throw Error("Produk masih dipakai pesanan aktif.");
    const index = state.products.findIndex(p=>p.id===productId);
    return index<0 ? null : state.products.splice(index,1)[0];
  });
  if (!target) return false;

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "delete",
      module: "marketplace",
      targetId: productId,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: { productName: target.name, sku: target.sku },
    });
  }

  return true;
}

export async function getInventoryLedger(): Promise<InventoryLedgerEntry[]> {
  return (await commerce()).ledger;
}

export async function updateMarketplaceVariantStock(
  productId: string,
  variantId: string,
  newStock: number,
  changeType: "order_placed" | "order_cancelled" | "manual_adjustment" | "restock",
  notes?: string,
  actor?: ActorInfo
): Promise<{ success: boolean; updatedStock: number }> {
  if (!Number.isSafeInteger(newStock) || newStock < 0) throw Error("Stok tidak valid.");
  const {product,variant,oldStock,changeQty} = await transaction(({products,ledger}) => {
  const product = products.find((p) => p.id === productId);
  if (!product) throw new Error("Produk tidak ditemukan");

  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) throw new Error("Varian tidak ditemukan");

  const oldStock = variant.stock;
  const changeQty = newStock - oldStock;
  variant.stock = Math.max(0, newStock);
  variant.updatedAt = new Date().toISOString();

  // Recalculate total product stock
  product.totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  product.updatedAt = new Date().toISOString();

  product.updatedAt = variant.updatedAt = new Date().toISOString();

  // Record into inventory ledger

  const ledgerEntry: InventoryLedgerEntry = {
    id: `led-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    variantId,
    productName: product.name,
    variantColor: variant.colorName,
    variantSku: variant.variantSku,
    changeQty,
    balanceAfter: variant.stock,
    changeType,
    actorId: actor?.userId,
    actorEmail: actor?.userEmail,
    notes: notes || `Penyesuaian stok dari ${oldStock} ke ${variant.stock}`,
    createdAt: new Date().toISOString(),
  };
  ledger.unshift(ledgerEntry);
  return {product,variant,oldStock,changeQty};
  });

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "stock_adjustment",
      module: "marketplace",
      targetId: variantId,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        productName: product.name,
        variantColor: variant.colorName,
        oldStock,
        newStock: variant.stock,
        changeQty,
        changeType,
        notes,
      },
    });
  }

  return { success: true, updatedStock: variant.stock };
}

export async function getAllLensOptions(): Promise<LensOption[]> {
  const lenses = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  return lenses.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveLensOption(
  lens: LensOption,
  actor?: ActorInfo
): Promise<LensOption> {
  const lenses = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  const idx = lenses.findIndex((l) => l.id === lens.id);
  const isNew = idx < 0;

  if (isNew) {
    lenses.push(lens);
  } else {
    lenses[idx] = { ...lenses[idx], ...lens };
  }

  await writeStore("marketplace_lenses", lenses);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: isNew ? "create_lens" : "update_lens",
      module: "marketplace",
      targetId: lens.id,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: { lensName: lens.name, price: lens.price, isActive: lens.isActive },
    });
  }

  return lens;
}

export async function deleteLensOption(
  lensId: string,
  actor?: ActorInfo
): Promise<boolean> {
  const lenses = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  const target = lenses.find((l) => l.id === lensId);
  if (!target) return false;

  const filtered = lenses.filter((l) => l.id !== lensId);
  await writeStore("marketplace_lenses", filtered);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "delete_lens",
      module: "marketplace",
      targetId: lensId,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: { lensName: target.name },
    });
  }

  return true;
}

// =============================================================================
// ADMIN ORDER MANAGEMENT & CS VERIFICATION
// =============================================================================

export async function verifyMarketplacePayment(
  orderId: string,
  actor?: ActorInfo,
  notes?: string
): Promise<MarketplaceOrder> {
  const result = await transaction(state => {
  const orders = state.orders;
  const idx = orders.findIndex((o) => o.id === orderId || o.orderCode === orderId);
  if (idx < 0) throw new Error("Pesanan tidak ditemukan");

  const order = orders[idx];
  if (order.orderStatus !== "WAITING_PAYMENT") throw Error("Pesanan tidak menunggu pembayaran.");
  order.paymentStatus = "PAID";
  // Transition to PROCESSING (Diproses Lab Lensa)
  order.orderStatus = "PROCESSING";
  order.adminNotes = notes || (order.adminNotes ? `${order.adminNotes} | Pembayaran di-ACC oleh CS (${actor?.userName || actor?.userEmail || "Admin CS"})` : `Pembayaran di-ACC oleh CS (${actor?.userName || actor?.userEmail || "Admin CS"})`);
  order.updatedAt = new Date().toISOString();

  orders[idx] = order;
  return order;
  });
  const order = result;

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "verify_payment",
      module: "marketplace",
      targetId: order.orderCode,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        orderCode: order.orderCode,
        customerName: order.customer.fullName,
        grandTotal: order.grandTotal,
        paymentMethod: order.paymentMethod,
        notes,
      },
    });
  }

  return order;
}

export async function updateMarketplaceOrderStatus(
  orderId: string,
  newStatus: MarketplaceOrder["orderStatus"],
  extra?: {
    trackingNumber?: string;
    courierName?: string;
    adminNotes?: string;
    cancellationReason?: string;
  },
  actor?: ActorInfo
): Promise<MarketplaceOrder> {
  const result = await transaction(state => {
  const orders = state.orders;
  const idx = orders.findIndex((o) => o.id === orderId || o.orderCode === orderId);
  if (idx < 0) throw new Error("Pesanan tidak ditemukan");

  const order = orders[idx];
  const oldStatus = order.orderStatus;
  const transitions: Record<MarketplaceOrder["orderStatus"], MarketplaceOrder["orderStatus"][]> = {
    WAITING_PAYMENT:["CANCELLED"], PAID:["PROCESSING","CANCELLED"], PROCESSING:["PACKED","SHIPPED","CANCELLED"],
    PACKED:["SHIPPED","CANCELLED"], SHIPPED:["COMPLETED"], COMPLETED:[], CANCELLED:[]
  };
  if (oldStatus===newStatus) return {order,oldStatus};
  if (!transitions[oldStatus]?.includes(newStatus)) throw Error("Perubahan status tidak valid.");
  if (newStatus==="SHIPPED" && (!extra?.trackingNumber?.trim() || order.paymentStatus!=="PAID")) throw Error("Pembayaran dan nomor resi wajib dikonfirmasi.");
  if (newStatus==="CANCELLED") {
    adjustOrderStock(state,order,true);
    order.cancelledAt = new Date().toISOString();
  }
  order.orderStatus = newStatus;
  order.updatedAt = new Date().toISOString();

  if (extra?.trackingNumber) {
    order.trackingNumber = extra.trackingNumber;
    order.shippedAt = new Date().toISOString();
  }
  if (extra?.courierName) {
    order.courierName = extra.courierName;
  }
  if (extra?.adminNotes) {
    order.adminNotes = extra.adminNotes;
  }
  if (extra?.cancellationReason) {
    order.cancellationReason = extra.cancellationReason;
    order.cancelledAt = new Date().toISOString();
  }
  if (newStatus === "COMPLETED") {
    order.deliveredAt = new Date().toISOString();
  }

  orders[idx] = order;
  return {order,oldStatus};
  });
  const {order,oldStatus} = result;

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "update_order_status",
      module: "marketplace",
      targetId: order.orderCode,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        orderCode: order.orderCode,
        customerName: order.customer.fullName,
        oldStatus,
        newStatus,
        trackingNumber: extra?.trackingNumber,
        notes: extra?.adminNotes,
      },
    });
  }

  return order;
}

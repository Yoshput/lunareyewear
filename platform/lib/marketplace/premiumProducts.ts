import { PREMIUM_FRAMES } from "@/lib/premiumCollection";
import type { MarketplaceProduct } from "./types";

const SEED_TIMESTAMP = "2026-12-24T08:00:00.000Z";

export const PREMIUM_MARKETPLACE_PRODUCTS: MarketplaceProduct[] = PREMIUM_FRAMES.map((f, idx) => ({
  id: `premium-${f.slug}`,
  sku: f.sku,
  name: f.name,
  slug: f.slug,
  collectionId: f.series,
  collectionName: f.series,
  shape: f.shape,
  material: f.material,
  dimensions: f.dimensions,
  colors: f.colors.map((c, ci) => ({
    name: c.name,
    hex: c.hex,
    image: ci === 0 ? f.cleanCoverImage : f.heroImage,
  })),
  basePrice: f.price,
  coverImage: f.cleanCoverImage,
  images: Array.from(new Set([f.cleanCoverImage, f.heroImage, f.detailImage])),
  lifestyleImages: [f.heroImage, f.detailImage],
  description: `${f.tagline}. ${f.description} ${f.detailNote}`,
  style: f.series,
  arAssetId: f.tryOnId,
  glassesId: f.tryOnId,
  recommendedFor: f.recommendedFor,
  isMarketplaceEligible: true,
  isFeatured: f.order <= 4 || f.slug === "25010val" || f.slug === "1083-happy-heart",
  isNewArrival: true,
  soldCount: 0,
  totalStock: 12,
  variants: f.colors.map((c, ci) => ({
    id: `var-premium-${f.valuttonId}-${ci + 1}`,
    productId: `premium-${f.slug}`,
    colorName: c.name,
    colorHex: c.hex,
    variantSku: `${f.sku}-${c.name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3)}`,
    stock: ci === 0 ? 6 : 3,
    reservedStock: 0,
    image: ci === 0 ? f.cleanCoverImage : f.heroImage,
    isActive: true,
    updatedAt: SEED_TIMESTAMP,
  })),
  sortOrder: 12 + idx,
  createdAt: SEED_TIMESTAMP,
  updatedAt: SEED_TIMESTAMP,
}));

export function mergePremiumProducts(existing: MarketplaceProduct[]): MarketplaceProduct[] {
  const existingIds = new Set(existing.map((p) => p.id));
  const existingSlugs = new Set(existing.map((p) => p.slug));
  const missing = PREMIUM_MARKETPLACE_PRODUCTS.filter(
    (p) => !existingIds.has(p.id) && !existingSlugs.has(p.slug),
  ).map((p) => structuredClone(p));
  return missing.length === 0 ? existing : [...existing, ...missing];
}

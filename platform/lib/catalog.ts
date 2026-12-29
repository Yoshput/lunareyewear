import { findPremiumFrame, PREMIUM_FRAMES, PREMIUM_SERIES_META } from "./premiumCollection";
import type { MarketplaceProduct } from "./marketplace/types";

export interface ProductColorVariant {
  name: string;
  hex?: string;
  image?: string;
}

export interface ProductDimensions {
  lensWidth?: number;    // mm (e.g. 52)
  frameWidth?: number;   // mm (e.g. 125)
  lensHeight?: number;   // mm (e.g. 41)
  bridgeWidth?: number;  // mm (e.g. 18)
  templeLength?: number; // mm (e.g. 150)
}

export interface CatalogItem {
  id: string;
  sku?: string;
  name: string;
  collection: string;
  shape: string;
  material?: string;
  dimensions?: ProductDimensions;
  colors?: ProductColorVariant[];
  price?: number;
  priceRange?: string;
  priceIncludesLens?: boolean;
  image: string;
  coverImage?: string;
  images: string[];
  lifestyleImages?: string[];
  posterImages?: string[];
  specsImage?: string;
  arAssetId?: string;
  recommendedFor: string[];
  description: string;
  style?: string;
  glassesId?: string;
}

/** Apply current media approval to old CMS rows without changing stored products. */
export function publicCatalogItem<T extends CatalogItem | MarketplaceProduct>(item: T): T {
  const frame = findPremiumFrame(item.sku) ?? findPremiumFrame(item.arAssetId) ?? findPremiumFrame(item.glassesId);
  if (!frame || frame.tryOnId) return item;
  const photo = (url: string) => url.includes(`/catalog/valutton-${frame.valuttonId}.`) ||
    url.includes(`/catalog/valutton-${frame.valuttonId}-tex.`) ? frame.heroImage : url;
  return {
    ...item,
    ...("image" in item && { image: photo(item.image || frame.heroImage) }),
    ...("variants" in item && {
      variants: item.variants?.map(variant => variant.image ? { ...variant, image: photo(variant.image) } : variant),
    }),
    coverImage: photo(item.coverImage || frame.heroImage),
    images: Array.from(new Set((item.images ?? []).map(photo))),
    colors: item.colors?.map(color => color.image ? { ...color, image: photo(color.image) } : color),
    arAssetId: undefined,
    glassesId: undefined,
  };
}

export interface CatalogCollection {
  id: string;
  title: string;
  badge: string;
  description: string;
  coverImage: string;
  images: string[];
  items: CatalogItem[];
}

export const CATALOG_COLLECTIONS: CatalogCollection[] = [
  {
    id: "lunar-clean-studio",
    title: "Lunar Clean Studio",
    badge: "Everyday Edit",
    description:
      "Kurasi frame harian Lunar Eyewear dengan siluet bersih, bobot ringan, dan finishing modern tanpa watermark.",
    coverImage: "/marketplace/frames-clean/frame-01.webp",
    images: [
      "/marketplace/frames-clean/frame-01.webp",
      "/marketplace/frames-clean/frame-03.webp",
      "/marketplace/frames-clean/frame-04.webp",
      "/marketplace/frames-clean/frame-05.webp",
    ],
    items: [
      {
        id: "lunar-studio-01",
        sku: "LNR-ST-01",
        name: "Lunar Square Clip-On Tortoise",
        collection: "Lunar Clean Studio",
        shape: "Square",
        material: "Acetate",
        dimensions: { lensWidth: 52, frameWidth: 138, lensHeight: 43, bridgeWidth: 18, templeLength: 145 },
        colors: [{ name: "Tortoise Brown", hex: "#5C3A21", image: "/marketplace/frames-clean/frame-01.webp" }],
        image: "/marketplace/frames-clean/frame-01.webp",
        coverImage: "/marketplace/frames-clean/frame-01.webp",
        images: ["/marketplace/frames-clean/frame-01.webp"],
        style: "Clip-On Square",
        recommendedFor: ["Round", "Oval", "Heart"],
        description: "Frame square acetate motif tortoise dilengkapi clip-on sunglasses magnetik untuk transisi indoor dan outdoor.",
        glassesId: "square-plastik-real",
      },
      {
        id: "lunar-studio-03",
        sku: "LNR-ST-03",
        name: "Lunar Geometric Matte Metal",
        collection: "Lunar Clean Studio",
        shape: "Geometric",
        material: "Metal",
        dimensions: { lensWidth: 50, frameWidth: 134, lensHeight: 44, bridgeWidth: 19, templeLength: 142 },
        colors: [{ name: "Matte Black", hex: "#1F1F1F", image: "/marketplace/frames-clean/frame-03.webp" }],
        image: "/marketplace/frames-clean/frame-03.webp",
        coverImage: "/marketplace/frames-clean/frame-03.webp",
        images: ["/marketplace/frames-clean/frame-03.webp"],
        style: "Thin Geometric",
        recommendedFor: ["Round", "Oval", "Square"],
        description: "Frame metal tipis berdesain geometric modern dengan nosepad silikon yang nyaman sepanjang hari.",
        glassesId: "hexagonal-rose-gold",
      },
      {
        id: "lunar-studio-04",
        sku: "LNR-ST-04",
        name: "Lunar Oval Olive Translucent",
        collection: "Lunar Clean Studio",
        shape: "Oval",
        material: "Acetate",
        dimensions: { lensWidth: 49, frameWidth: 132, lensHeight: 40, bridgeWidth: 18, templeLength: 142 },
        colors: [{ name: "Translucent Olive", hex: "#5A4E36", image: "/marketplace/frames-clean/frame-04.webp" }],
        image: "/marketplace/frames-clean/frame-04.webp",
        coverImage: "/marketplace/frames-clean/frame-04.webp",
        images: ["/marketplace/frames-clean/frame-04.webp"],
        style: "Slim Oval",
        recommendedFor: ["Square", "Heart", "Oval"],
        description: "Siluet oval ramping bernuansa olive transparan yang ringan dan proporsional untuk pemakaian harian.",
        glassesId: "oval-kecil-real",
      },
      {
        id: "lunar-studio-05",
        sku: "LNR-ST-05",
        name: "Lunar Cat-Eye Icy Smoke",
        collection: "Lunar Clean Studio",
        shape: "Cat-Eye",
        material: "Acetate",
        dimensions: { lensWidth: 51, frameWidth: 136, lensHeight: 42, bridgeWidth: 18, templeLength: 144 },
        colors: [{ name: "Icy Smoke Grey", hex: "#8C8881", image: "/marketplace/frames-clean/frame-05.webp" }],
        image: "/marketplace/frames-clean/frame-05.webp",
        coverImage: "/marketplace/frames-clean/frame-05.webp",
        images: ["/marketplace/frames-clean/frame-05.webp"],
        style: "Translucent Cat-Eye",
        recommendedFor: ["Round", "Oval", "Heart"],
        description: "Frame cat-eye transparan bernuansa smoke grey yang bersih, modern, dan ringan dipakai.",
        glassesId: "cateye-lebar-real",
      },
      {
        id: "lunar-studio-06",
        sku: "LNR-ST-06",
        name: "Lunar Cat-Eye Classic Jet Black",
        collection: "Lunar Clean Studio",
        shape: "Cat-Eye",
        material: "Acetate",
        dimensions: { lensWidth: 52, frameWidth: 137, lensHeight: 43, bridgeWidth: 17, templeLength: 145 },
        colors: [{ name: "Jet Black", hex: "#111111", image: "/marketplace/frames-clean/frame-06.webp" }],
        image: "/marketplace/frames-clean/frame-06.webp",
        coverImage: "/marketplace/frames-clean/frame-06.webp",
        images: ["/marketplace/frames-clean/frame-06.webp"],
        style: "Classic Cat-Eye",
        recommendedFor: ["Round", "Oval", "Diamond"],
        description: "Frame cat-eye hitam tegas berbahan acetate solid untuk karakter wajah yang rapi dan profesional.",
        glassesId: "cateye-lebar-real",
      },
      {
        id: "lunar-studio-07",
        sku: "LNR-ST-07",
        name: "Lunar Round Espresso",
        collection: "Lunar Clean Studio",
        shape: "Round",
        material: "Acetate",
        dimensions: { lensWidth: 48, frameWidth: 134, lensHeight: 44, bridgeWidth: 19, templeLength: 143 },
        colors: [{ name: "Espresso Brown", hex: "#4A2E22", image: "/marketplace/frames-clean/frame-07.webp" }],
        image: "/marketplace/frames-clean/frame-07.webp",
        coverImage: "/marketplace/frames-clean/frame-07.webp",
        images: ["/marketplace/frames-clean/frame-07.webp"],
        style: "Classic Round",
        recommendedFor: ["Square", "Heart", "Oval"],
        description: "Frame bulat klasik warna cokelat espresso yang ringan dan fleksibel untuk aktivitas kerja maupun santai.",
        glassesId: "oval-kecil-real",
      },
      {
        id: "lunar-studio-08",
        sku: "LNR-ST-08",
        name: "Lunar Round Metal Rose Gold",
        collection: "Lunar Clean Studio",
        shape: "Round",
        material: "Metal",
        dimensions: { lensWidth: 49, frameWidth: 133, lensHeight: 45, bridgeWidth: 19, templeLength: 142 },
        colors: [{ name: "Rose Gold", hex: "#B77C5E", image: "/marketplace/frames-clean/frame-08.webp" }],
        image: "/marketplace/frames-clean/frame-08.webp",
        coverImage: "/marketplace/frames-clean/frame-08.webp",
        images: ["/marketplace/frames-clean/frame-08.webp"],
        style: "Minimalist Metal",
        recommendedFor: ["Square", "Oval", "Diamond"],
        description: "Frame metal bundar tipis berwarna rose gold dengan nosepad ergonomis dan bobot ultra-ringan.",
        glassesId: "hexagonal-rose-gold",
      },
      {
        id: "lunar-studio-09",
        sku: "LNR-ST-09",
        name: "Lunar Cat-Eye Soft Blush",
        collection: "Lunar Clean Studio",
        shape: "Cat-Eye",
        material: "Acetate",
        dimensions: { lensWidth: 51, frameWidth: 135, lensHeight: 42, bridgeWidth: 18, templeLength: 144 },
        colors: [{ name: "Clear Rose Pink", hex: "#BFA3A0", image: "/marketplace/frames-clean/frame-09.webp" }],
        image: "/marketplace/frames-clean/frame-09.webp",
        coverImage: "/marketplace/frames-clean/frame-09.webp",
        images: ["/marketplace/frames-clean/frame-09.webp"],
        style: "Pastel Cat-Eye",
        recommendedFor: ["Round", "Oval", "Heart"],
        description: "Frame cat-eye transparan nuansa rose pink lembut untuk gaya kasual yang cerah dan ringan.",
        glassesId: "cateye-pastel",
      },
      {
        id: "lunar-studio-10",
        sku: "LNR-ST-10",
        name: "Lunar Square Bold Black",
        collection: "Lunar Clean Studio",
        shape: "Square",
        material: "Acetate",
        dimensions: { lensWidth: 52, frameWidth: 140, lensHeight: 43, bridgeWidth: 19, templeLength: 145 },
        colors: [{ name: "Jet Black", hex: "#141414", image: "/marketplace/frames-clean/frame-10.webp" }],
        image: "/marketplace/frames-clean/frame-10.webp",
        coverImage: "/marketplace/frames-clean/frame-10.webp",
        images: ["/marketplace/frames-clean/frame-10.webp"],
        style: "Unisex Square",
        recommendedFor: ["Round", "Oval", "Oblong"],
        description: "Frame kotak unisex berstruktur tegas warna hitam solid dengan detail rivet metal di sisi depan.",
        glassesId: "square-plastik-real",
      },
      {
        id: "lunar-studio-11",
        sku: "LNR-ST-11",
        name: "Lunar Round Clear Charcoal",
        collection: "Lunar Clean Studio",
        shape: "Round",
        material: "Acetate",
        dimensions: { lensWidth: 48, frameWidth: 134, lensHeight: 44, bridgeWidth: 19, templeLength: 143 },
        colors: [{ name: "Clear Charcoal", hex: "#6D7175", image: "/marketplace/frames-clean/frame-11.webp" }],
        image: "/marketplace/frames-clean/frame-11.webp",
        coverImage: "/marketplace/frames-clean/frame-11.webp",
        images: ["/marketplace/frames-clean/frame-11.webp"],
        style: "Clear Round",
        recommendedFor: ["Square", "Heart", "Oval"],
        description: "Frame bulat transparan abu charcoal yang minimalis dan nyaman untuk aktivitas di depan layar.",
        glassesId: "semi-kotak-real",
      },
      {
        id: "lunar-studio-12",
        sku: "LNR-ST-12",
        name: "Lunar Round Classic Black Gold",
        collection: "Lunar Clean Studio",
        shape: "Round",
        material: "Acetate",
        dimensions: { lensWidth: 49, frameWidth: 135, lensHeight: 45, bridgeWidth: 19, templeLength: 144 },
        colors: [{ name: "Black Gold", hex: "#1C1C1C", image: "/marketplace/frames-clean/frame-12.webp" }],
        image: "/marketplace/frames-clean/frame-12.webp",
        coverImage: "/marketplace/frames-clean/frame-12.webp",
        images: ["/marketplace/frames-clean/frame-12.webp"],
        style: "Classic Round",
        recommendedFor: ["Square", "Oval", "Diamond"],
        description: "Frame bulat hitam dengan aksen pin gold rapi di sudut bingkai untuk tampilan kasual maupun formal.",
        glassesId: "oval-kecil-real",
      },
    ],
  },
  ...PREMIUM_SERIES_META.map((series) => {
    const items = PREMIUM_FRAMES.filter((f) => f.series === series.title).map((f) => ({
      id: `premium-${f.slug}`,
      sku: f.sku,
      name: f.name,
      collection: f.series,
      shape: f.shape,
      material: f.material,
      dimensions: f.dimensions,
      colors: f.colors.map((c, ci) => ({
        name: c.name,
        hex: c.hex,
        image: ci === 0 ? f.cleanCoverImage : f.heroImage,
      })),
      price: f.price,
      image: f.heroImage,
      coverImage: f.cleanCoverImage,
      images: Array.from(new Set([f.cleanCoverImage, f.heroImage, f.detailImage])),
      lifestyleImages: [f.heroImage, f.detailImage],
      posterImages: ["/katalog/Premium Collection/cover-premium-2026.webp"],
      arAssetId: f.tryOnId,
      glassesId: f.tryOnId,
      recommendedFor: f.recommendedFor,
      description: `${f.tagline}. ${f.description} ${f.detailNote}`,
      style: f.series,
    }));
    return {
      id: series.id,
      title: series.title,
      badge: series.badge,
      description: series.description,
      coverImage: series.coverImage,
      images: items.flatMap((i) => i.images),
      items,
    };
  }),
];

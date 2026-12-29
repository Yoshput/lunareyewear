// Single source of truth for the Premium Frame Collection 2026 (from Katalog Frame Premium.pdf).
// Paired 1-to-1 with the cleaned studio white-background AR/3D Try-On frames in lib/valutton.ts.

export interface PremiumFrameColor {
  name: string;
  hex: string;
}

export interface PremiumFrameDimensions {
  lensWidth: number;    // mm
  frameWidth: number;   // mm
  lensHeight: number;   // mm
  bridgeWidth: number;  // mm
  templeLength: number; // mm
}

export interface PremiumFrameMeta {
  order: number;
  valuttonId: string;
  slug: string;
  sku: string;
  name: string;
  series: "EBC Flexi Series" | "Memory Steel" | "Happy Heart" | "Vallotton";
  shape: "Round" | "Square" | "Rectangle" | "Geometric";
  material: string;
  price: number;
  priceLabel: string;
  tagline: string;
  description: string;
  detailNote: string;
  dimensions: PremiumFrameDimensions;
  colors: PremiumFrameColor[];
  activeColorLabel: string;
  recommendedFor: string[];
  heroImage: string;
  detailImage: string;
  cleanCoverImage: string;
  /** Only set for models approved for both virtual fitting and 3D preview. */
  tryOnId?: string;
  layoutSide: "left" | "right";
}

export const PREMIUM_SERIES_META = [
  {
    id: "ebc-flexi-series",
    title: "EBC Flexi Series",
    badge: "Flexi Collection",
    description:
      "Koleksi frame lentur dan ringan dengan konstruksi flexi tahan tekuk yang nyaman dipakai dari pagi hingga malam.",
    coverImage: "/katalog/Premium Collection/f26-hero.webp",
  },
  {
    id: "memory-steel",
    title: "Memory Steel",
    badge: "Memory Steel",
    description:
      "Perpaduan karakter memory steel yang kembali ke bentuk semula dengan nuansa warna hangat yang membumi.",
    coverImage: "/katalog/Premium Collection/1048-hero.webp",
  },
  {
    id: "happy-heart",
    title: "Happy Heart",
    badge: "Classic Metal Bridge",
    description:
      "Sentuhan jembatan logam tipis berpadu siluet tegas dan aksen double rivet metal untuk aura rapi tak lekang waktu.",
    coverImage: "/katalog/Premium Collection/1083-hero.webp",
  },
  {
    id: "vallotton",
    title: "Vallotton",
    badge: "Vallotton 2026",
    description:
      "Lini flagship Vallotton dengan engsel logam presisi, jembatan keyhole/emas tipis, dan keseimbangan proporsi harian.",
    coverImage: "/katalog/Premium Collection/25020val-hero.webp",
  },
] as const;

export const PREMIUM_FRAMES: PremiumFrameMeta[] = [
  {
    order: 1,
    valuttonId: "1500",
    slug: "f26-ebc-flexi",
    sku: "F26-EBC-FLEXI",
    name: "F26 EBC FLEXI",
    series: "EBC Flexi Series",
    shape: "Round",
    material: "EBC Flexi Acetate",
    price: 950000,
    priceLabel: "950K",
    tagline: "Ringan yang Mengikuti Ritme Harimu",
    description:
      "Dirancang untuk menemani jadwal padat tanpa meninggalkan jejak lelah di pangkal hidung. Lentur, kokoh, dan tetap terasa tenang dipandang sejak pagi hingga malam.",
    detailNote:
      "Konstruksi flexi lentur dengan finishing halus yang tahan tekuk untuk pemakaian aktif setiap hari.",
    dimensions: { lensWidth: 48, frameWidth: 137, lensHeight: 47, bridgeWidth: 20, templeLength: 145 },
    colors: [
      { name: "Grey", hex: "#4D5358" },
      { name: "Black", hex: "#1B1C1E" },
      { name: "Caramel", hex: "#9E6A4A" },
    ],
    activeColorLabel: "Charcoal Grey",
    recommendedFor: ["Square", "Oval", "Heart", "Diamond"],
    heroImage: "/katalog/Premium Collection/f26-hero.webp",
    detailImage: "/katalog/Premium Collection/f26-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1500.webp?v=3",
    tryOnId: "1500",
    layoutSide: "left",
  },
  {
    order: 2,
    valuttonId: "1511",
    slug: "f6-ebc-flexi",
    sku: "F6-EBC-FLEXI",
    name: "F6 EBC FLEXI",
    series: "EBC Flexi Series",
    shape: "Rectangle",
    material: "EBC Flexi Acetate",
    price: 950000,
    priceLabel: "950K",
    tagline: "Siluet Ramping, Kesan Tetap Tajam",
    description:
      "Proporsi tipisnya memberi ruang bagi wajahmu untuk bicara lebih dulu. Pilihan tepat buat kamu yang menyukai gaya bersih, praktis, dan effortless di segala suasana.",
    detailNote:
      "Profil bridge ramping dan tepi acetate lentur transparan yang memantulkan cahaya secara lembut.",
    dimensions: { lensWidth: 50, frameWidth: 130, lensHeight: 33, bridgeWidth: 18, templeLength: 140 },
    colors: [
      { name: "Caramel", hex: "#C89882" },
      { name: "Grey", hex: "#7F8487" },
    ],
    activeColorLabel: "Caramel Rose",
    recommendedFor: ["Round", "Oval", "Heart"],
    heroImage: "/katalog/Premium Collection/f6-hero.webp",
    detailImage: "/katalog/Premium Collection/f6-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1511.webp?v=4",
    tryOnId: "1511",
    layoutSide: "right",
  },
  {
    order: 3,
    valuttonId: "1505",
    slug: "f16-ebc-flexi",
    sku: "F16-EBC-FLEXI",
    name: "F16 EBC FLEXI",
    series: "EBC Flexi Series",
    shape: "Round",
    material: "EBC Flexi Acetate",
    price: 950000,
    priceLabel: "950K",
    tagline: "Keseimbangan Nyaman untuk Setiap Sudut",
    description:
      "Hadir dengan dimensi sedang yang mudah beradaptasi dengan berbagai bentuk wajah. Terasa pas saat bekerja di depan layar, santai saat diajak berjalan jauh.",
    detailNote:
      "Kelenturan engsel presisi yang memeluk lembut tanpa menekan area pelipis.",
    dimensions: { lensWidth: 49, frameWidth: 135, lensHeight: 45, bridgeWidth: 19, templeLength: 138 },
    colors: [
      { name: "Black", hex: "#161718" },
      { name: "Caramel", hex: "#9E6A4A" },
      { name: "Grey", hex: "#7F8487" },
    ],
    activeColorLabel: "Black",
    recommendedFor: ["Square", "Oblong", "Diamond", "Oval"],
    heroImage: "/katalog/Premium Collection/f16-hero.webp",
    detailImage: "/katalog/Premium Collection/f16-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1505.webp?v=3",
    tryOnId: "1505",
    layoutSide: "left",
  },
  {
    order: 4,
    valuttonId: "1513",
    slug: "1048-ebc-flexi",
    sku: "1048-EBC-FLEXI",
    name: "1048 EBC FLEXI",
    series: "Memory Steel",
    shape: "Square",
    material: "Memory Steel & Acetate",
    price: 1050000,
    priceLabel: "1050K",
    tagline: "Ketangguhan yang Terlihat Begitu Lembut",
    description:
      "Perpaduan karakter memory steel yang kembali ke bentuk semula dengan nuansa warna hangat yang membumi. Sebuah investasi kenyamanan untuk hari-hari yang tak pernah diam.",
    detailNote:
      "Engsel presisi dan inti gagang memory steel ramping yang ringan sekaligus adaptif.",
    dimensions: { lensWidth: 49, frameWidth: 137, lensHeight: 49, bridgeWidth: 18, templeLength: 140 },
    colors: [
      { name: "Caramel", hex: "#967960" },
      { name: "Brown", hex: "#5B3E2B" },
    ],
    activeColorLabel: "Champagne Caramel",
    recommendedFor: ["Round", "Oval", "Heart"],
    heroImage: "/katalog/Premium Collection/1048-hero.webp",
    detailImage: "/katalog/Premium Collection/1048-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1513.webp?v=3",
    tryOnId: "1513",
    layoutSide: "right",
  },
  {
    order: 5,
    valuttonId: "1517",
    slug: "1050-ebc-flexi",
    sku: "1050-EBC-FLEXI",
    name: "1050 EBC FLEXI",
    series: "Memory Steel",
    shape: "Square",
    material: "Memory Steel & Acetate",
    price: 1050000,
    priceLabel: "1050K",
    tagline: "Hangat, Rapi, dan Siap Diandalkan",
    description:
      "Diciptakan untuk kamu yang menghargai detail sederhana namun matang. Balutan warna caramel lembutnya mudah menyatu dengan busana kerja maupun gaya kasual akhir pekan.",
    detailNote:
      "Sambungan gagang presisi berpadu nosepad ergonomis yang menjaga posisi frame tetap stabil.",
    dimensions: { lensWidth: 49, frameWidth: 140, lensHeight: 40, bridgeWidth: 17, templeLength: 140 },
    colors: [{ name: "Caramel", hex: "#988574" }],
    activeColorLabel: "Warm Caramel",
    recommendedFor: ["Round", "Oval", "Diamond"],
    heroImage: "/katalog/Premium Collection/1050-hero.webp",
    detailImage: "/katalog/Premium Collection/1050-detail.webp",
    cleanCoverImage: "/katalog/Premium Collection/1050-hero.webp",
    layoutSide: "left",
  },
  {
    order: 6,
    valuttonId: "1522",
    slug: "1083-happy-heart",
    sku: "1083-HH",
    name: "1083 Happy Heart",
    series: "Happy Heart",
    shape: "Square",
    material: "Acetate & Metal Bridge",
    price: 1400000,
    priceLabel: "1400K",
    tagline: "Klasik yang Tidak Pernah Kehilangan Pesona",
    description:
      "Sentuhan jembatan logam berpadu siluet tegas menciptakan aura rapi yang tak lekang waktu. Pilihan berkarakter saat kamu ingin tampil percaya diri tanpa harus berlebihan.",
    detailNote:
      "Double rivet metal di sisi depan dan bridge logam tipis sebagai aksen kemewahan yang tenang.",
    dimensions: { lensWidth: 49, frameWidth: 140, lensHeight: 46, bridgeWidth: 19, templeLength: 145 },
    colors: [
      { name: "Black", hex: "#141616" },
      { name: "Grey", hex: "#7F8487" },
    ],
    activeColorLabel: "Black Metal",
    recommendedFor: ["Round", "Oval", "Heart"],
    heroImage: "/katalog/Premium Collection/1083-hero.webp",
    detailImage: "/katalog/Premium Collection/1083-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1522.webp?v=3",
    tryOnId: "1522",
    layoutSide: "right",
  },
  {
    order: 7,
    valuttonId: "1527",
    slug: "25020val",
    sku: "25020VAL",
    name: "25020VAL",
    series: "Vallotton",
    shape: "Round",
    material: "Acetate",
    price: 1250000,
    priceLabel: "1250K",
    tagline: "Transparansi Tenang dalam Balutan Klasik",
    description:
      "Jembatan keyhole dan rona abu-abu transparan memberi kesan ringan sekaligus intelektual. Mudah menemani obrolan santai di kafe hingga ruang rapat paling serius.",
    detailNote:
      "Ukiran vallotton halus di sisi gagang serta potongan engsel logam presisi dan bersih.",
    dimensions: { lensWidth: 49, frameWidth: 139, lensHeight: 48, bridgeWidth: 21, templeLength: 144 },
    colors: [{ name: "Grey", hex: "#635F63" }],
    activeColorLabel: "Graphite Grey",
    recommendedFor: ["Square", "Oblong", "Diamond", "Oval"],
    heroImage: "/katalog/Premium Collection/25020val-hero.webp",
    detailImage: "/katalog/Premium Collection/25020val-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1527.webp?v=3",
    tryOnId: "1527",
    layoutSide: "left",
  },
  {
    order: 8,
    valuttonId: "1531",
    slug: "25001val",
    sku: "25001VAL",
    name: "25001VAL",
    series: "Vallotton",
    shape: "Geometric",
    material: "Acetate",
    price: 1250000,
    priceLabel: "1250K",
    tagline: "Berani dalam Garis yang Sederhana",
    description:
      "Siluet bulat-tegas berwarna hitam pekat menghadirkan bingkai wajah yang kuat dan berwibawa. Cocok buat kamu yang ingin satu kacamata utama yang selalu terlihat put-together.",
    detailNote:
      "Engsel logam kokoh dengan nosepad ergonomis yang menjaga posisi frame tetap stabil.",
    dimensions: { lensWidth: 50, frameWidth: 145, lensHeight: 51, bridgeWidth: 17, templeLength: 145 },
    colors: [{ name: "Black", hex: "#111212" }],
    activeColorLabel: "Deep Black",
    recommendedFor: ["Oval", "Round", "Heart", "Square"],
    heroImage: "/katalog/Premium Collection/25001val-hero.webp",
    detailImage: "/katalog/Premium Collection/25001val-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1531.webp?v=3",
    tryOnId: "1531",
    layoutSide: "right",
  },
  {
    order: 9,
    valuttonId: "1535",
    slug: "25017val",
    sku: "25017VAL",
    name: "25017VAL",
    series: "Vallotton",
    shape: "Square",
    material: "Acetate & Metal Temple",
    price: 1250000,
    priceLabel: "1250K",
    tagline: "Ruang Lega untuk Pandangan yang Lebih Luas",
    description:
      "Lebar frame 15 cm memberikan kenyamanan ekstra bagi kamu yang menyukai fit lapang tanpa tekanan di sisi kepala. Dipadukan warna grey modern yang terasa sejuk dan dewasa.",
    detailNote:
      "Bridge dan gagang bernuansa tipis dengan finishing rapi yang menyeimbangkan lebar frame depan.",
    dimensions: { lensWidth: 49, frameWidth: 150, lensHeight: 48, bridgeWidth: 18, templeLength: 146 },
    colors: [{ name: "Grey", hex: "#666261" }],
    activeColorLabel: "Ash Grey",
    recommendedFor: ["Round", "Oval", "Heart"],
    heroImage: "/katalog/Premium Collection/25017val-hero.webp",
    detailImage: "/katalog/Premium Collection/25017val-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1535.webp?v=4",
    tryOnId: "1535",
    layoutSide: "left",
  },
  {
    order: 10,
    valuttonId: "1539",
    slug: "25003val",
    sku: "25003VAL",
    name: "25003VAL",
    series: "Vallotton",
    shape: "Round",
    material: "Acetate",
    price: 1000000,
    priceLabel: "1000K",
    tagline: "Tegas, Bersih, dan Nyaman Sepanjang Hari",
    description:
      "Desain yang berfokus pada keseimbangan fungsi dan estetika harian. Memberi sentuhan rapi seketika bahkan saat kamu hanya mengenakan kaus polos favoritmu.",
    detailNote:
      "Aksen dua titik logam (twin rivets), engsel kokoh, dan ukiran vallotton halus pada gagang.",
    dimensions: { lensWidth: 48, frameWidth: 137, lensHeight: 48, bridgeWidth: 19, templeLength: 145 },
    colors: [{ name: "Black", hex: "#121314" }],
    activeColorLabel: "Onyx Gold",
    recommendedFor: ["Square", "Oblong", "Oval", "Diamond"],
    heroImage: "/katalog/Premium Collection/25003val-hero.webp",
    detailImage: "/katalog/Premium Collection/25003val-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1539.webp?v=3",
    tryOnId: "1539",
    layoutSide: "right",
  },
  {
    order: 11,
    valuttonId: "1546",
    slug: "25010val",
    sku: "25010VAL",
    name: "25010VAL",
    series: "Vallotton",
    shape: "Square",
    material: "Acetate & Gold Bridge",
    price: 1250000,
    priceLabel: "1250K",
    tagline: "Kehangatan Modern yang Terasa Personal",
    description:
      "Sentuhan warna hangat berpadu jembatan logam keemasan menghadirkan kesan manis tanpa kehilangan wibawa. Dirancang untuk memeluk hari-hari terbaikmu dengan rasa nyaman yang tulus.",
    detailNote:
      "Jembatan logam emas tipis yang menyambung mulus ke lengkungan acetate bertekstur bening.",
    dimensions: { lensWidth: 50, frameWidth: 138, lensHeight: 45, bridgeWidth: 22, templeLength: 146 },
    colors: [
      { name: "Caramel", hex: "#83543D" },
      { name: "Grey", hex: "#7F8487" },
    ],
    activeColorLabel: "Amber Gold",
    recommendedFor: ["Round", "Oval", "Heart"],
    heroImage: "/katalog/Premium Collection/25010val-hero.webp",
    detailImage: "/katalog/Premium Collection/25010val-detail.webp",
    cleanCoverImage: "/Frame%20Valutton/catalog/valutton-1546.webp?v=3",
    tryOnId: "1546",
    layoutSide: "left",
  },
];

export function formatCm(mm: number) {
  return `${(mm / 10).toString().replace(".", ",")} cm`;
}

export function findPremiumFrame(query: string | null | undefined) {
  if (!query) return undefined;
  const q = query.trim().toLowerCase();
  return PREMIUM_FRAMES.find(
    (f) =>
      f.valuttonId === q ||
      f.slug === q ||
      f.tryOnId === q ||
      `valutton-${f.valuttonId}` === q ||
      `valutton:${f.valuttonId}` === q ||
      f.sku.toLowerCase() === q,
  );
}

// Stored CMS records may still contain an old glassesId.
export function hasTryOn(id: string | null | undefined): id is string {
  if (!id) return false;
  const premium = findPremiumFrame(id);
  return !premium || Boolean(premium.tryOnId);
}

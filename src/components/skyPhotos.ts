export const concepts = [
  "Orbit",
  "Film",
  "Focus",
  "Panels",
  "Mosaic",
  "Museum",
  "Classic",
];
export const preview = Number(
  new URLSearchParams(location.search).get("gallery"),
);
export const galleryPreview =
  Number.isInteger(preview) && preview >= 1 && preview <= concepts.length;

export const cards = [
  {
    src: "gallery/amanda-vest-portrait",
    portrait: "amanda-vest-portrait",
    w: 720,
    h: 900,
    href: "/katalog",
    id: [
      "Amanda · Wajah Lunar",
      "Koleksi khas Lunar",
      "Amanda memakai bingkai gelap Lunar",
    ],
    en: [
      "Amanda · Face of Lunar",
      "Signature frames",
      "Amanda wearing dark Lunar frames",
    ],
  },
  {
    src: "atelier/store-island",
    portrait: "lunar-mirror",
    w: 1080,
    h: 810,
    href: "#atelier",
    id: [
      "Cermin Signature",
      "Area mencoba kacamata",
      "Meja pajangan dan cermin setengah bulan",
    ],
    en: [
      "Signature mirror",
      "The fitting area",
      "Display island and crescent mirror",
    ],
  },
  {
    src: "atelier/store-wide",
    portrait: "lunar-hall",
    w: 1200,
    h: 900,
    href: "#atelier",
    id: [
      "Ruang kurasi",
      "Galeri utama",
      "Interior toko Lunar Eyewear di Tegal",
    ],
    en: [
      "Inside Lunar",
      "Main gallery",
      "Lunar Eyewear store interior in Tegal",
    ],
  },
  {
    src: "atelier/display-flatlay",
    portrait: "amanda-maroon-portrait",
    w: 1080,
    h: 810,
    href: "/katalog",
    id: [
      "Gaya sehari-hari",
      "Pilihan bingkai",
      "Pilihan bingkai kacamata Lunar untuk sehari-hari",
    ],
    en: [
      "Everyday looks",
      "Curated frames",
      "Everyday frames from the Lunar collection",
    ],
  },
  {
    src: "atelier/store-neon",
    portrait: "lunar-cashier",
    w: 1080,
    h: 810,
    href: "#atelier",
    id: ["Lunar Atelier", "Tegal, Jawa Tengah", "Logo Lunar di dinding galeri"],
    en: [
      "Lunar Atelier",
      "Tegal, Central Java",
      "Lunar sign on the gallery wall",
    ],
  },
];

// Keep portraits on the three brightest phases, away from the narrow crescents.
export const orbitCards = [
  { ...cards[4], portrait: "atelier/store-neon" },
  {
    portrait: "lunar-wall",
    href: "#atelier",
    id: ["Dinding koleksi", "Ruang Lunar"],
    en: ["The frame wall", "Inside Lunar"],
  },
  cards[1],
  cards[0],
  cards[3],
  {
    portrait: "lookbook/amanda-01",
    href: "/katalog",
    id: ["Gaya Amanda", "Bingkai ringan"],
    en: ["Amanda's look", "Lightweight frames"],
  },
  cards[2],
  {
    portrait: "lunar-cashier",
    href: "#atelier",
    id: ["Layanan Lunar", "Tegal, Jawa Tengah"],
    en: ["At the counter", "Tegal, Central Java"],
  },
];

export const concepts = [
  {
    id: "quiet-atelier",
    name: "Quiet Atelier",
    tag: "Less, but considered.",
    description:
      "A quiet expression of everyday luxury. Airy compositions, timeless frames, and room to breathe.",
    color: "#aab2bf",
  },
  {
    id: "sculptural-gallery",
    name: "Sculptural Gallery",
    tag: "Objects of perspective.",
    description:
      "An architectural study of eyewear. Asymmetric compositions and frames presented as collected objects.",
    color: "#c5cedc",
  },
  {
    id: "electric-signature",
    name: "Electric Signature",
    tag: "A clearer kind of bold.",
    description:
      "A confident brand signature. Electric-blue punctuation on a precise, modern white canvas.",
    color: "#1769ff",
  },
  {
    id: "editorial-boutique",
    name: "Editorial Boutique",
    tag: "Your everyday editorial.",
    description:
      "The boutique through a fashion lens. Campaign-led stories, expressive crops, and magazine rhythms.",
    color: "#ff873d",
  },
  {
    id: "lunar-horizon",
    name: "Lunar Horizon",
    tag: "See beyond the everyday.",
    description:
      "A softer future for optical. Open horizons, atmospheric silver, and a fluid collection experience.",
    color: "#b9d1f5",
  },
] as const;
export type ConceptId = (typeof concepts)[number]["id"];
export const images = {
  optical: "/images/orbit.webp",
  classic: "/images/studio.webp",
  sun: "/images/sol.webp",
  portrait: "/images/campaign.webp",
};
export const products = [
  {
    id: "01",
    name: "The Orbit",
    type: "Optical",
    shape: "Panto · Smoke",
    image: images.optical,
    detail:
      "A translucent smoke frame with a rounded panto silhouette. A study in subtle, everyday expression.",
  },
  {
    id: "02",
    name: "The Studio",
    type: "Optical",
    shape: "Round · Silver",
    image: images.classic,
    detail:
      "A defined silhouette for a considered everyday wardrobe. Familiar lines, a fresh perspective.",
  },
  {
    id: "03",
    name: "The Sol",
    type: "Sun",
    shape: "Statement · Tortoise",
    image: images.sun,
    detail:
      "An expressive sun frame with a sculptural profile. An invitation to slow down and step outside.",
  },
];
export type Product = (typeof products)[number];
export type Actions = {
  onProduct: (p: Product) => void;
  onBook: () => void;
  onContact: () => void;
  onStudio?: () => void;
};

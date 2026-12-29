import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Studio Photobooth Interaktif dan Cetak Foto Instan",
  description: "Studio photobooth interaktif Lunar Eyewear. Jepret foto estetik gratis dengan aneka frame unik, filter warna retro dan film, serta unduh instan ke HP via scan QR code.",
  keywords: [
    "photobooth tegal",
    "photobooth kacamata",
    "studio photobooth gratis",
    "cetak foto photobooth",
    "photobooth event tegal",
    "frame photobooth estetik",
    "lunar eyewear photobooth",
  ],
  openGraph: {
    title: "Studio Photobooth Interaktif dan Cetak Foto Instan | Lunar Eyewear",
    description: "Foto seru di photobooth Lunar Eyewear dengan frame estetik dan scan QR langsung simpan ke galeri smartphone.",
    url: "https://lunareyewear.com/photobooth",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Photobooth Lunar Eyewear" }],
  },
  alternates: { canonical: "https://lunareyewear.com/photobooth" },
};

export default function PhotoboothLayout({ children }: { children: React.ReactNode }) {
  const photoboothSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://lunareyewear.com/photobooth#app",
        name: "Studio Photobooth Interaktif Lunar Eyewear",
        url: "https://lunareyewear.com/photobooth",
        applicationCategory: "PhotographyApplication",
        operatingSystem: "All",
        browserRequirements: "Requires WebRTC and Camera access",
        description: "Studio photobooth interaktif dengan filter visual estetik, multi-slot frame layouts, dan QR Code generator instan.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "IDR",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "5.0",
          reviewCount: "7580",
          bestRating: "5",
          worstRating: "1",
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://lunareyewear.com/photobooth#breadcrumb",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: "https://lunareyewear.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Photobooth",
            item: "https://lunareyewear.com/photobooth",
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(photoboothSchema) }}
      />
      {children}
    </>
  );
}

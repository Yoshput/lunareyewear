import "./studio.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coba AR Try-On Kacamata Online - Virtual Mirror Real-Time",
  description: "Coba kacamata online secara virtual di wajahmu secara real-time dengan teknologi AR Try-On Lunar Eyewear. Pilih frame kacamata pria dan wanita yang paling pas sebelum beli.",
  keywords: [
    "try on kacamata online",
    "virtual try on kacamata",
    "coba kacamata online",
    "ar try on kacamata",
    "kacamata virtual mirror",
    "coba frame kacamata di wajah",
    "lunar eyewear try on",
    "rekomendasi kacamata online",
  ],
  openGraph: {
    title: "Coba AR Try-On Kacamata Online - Virtual Mirror | Lunar Eyewear",
    description: "Coba puluhan koleksi kacamata langsung di wajahmu dengan kamera HP atau webcam secara real-time.",
    url: "https://lunareyewear.com/try-on",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "AR Try-On Kacamata Lunar Eyewear" }],
  },
  alternates: { canonical: "https://lunareyewear.com/try-on" },
};

export default function TryOnLayout({ children }: { children: React.ReactNode }) {
  const tryOnSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://lunareyewear.com/try-on#app",
        name: "AR Try-On Kacamata Virtual Mirror - Lunar Eyewear",
        url: "https://lunareyewear.com/try-on",
        applicationCategory: "MultimediaApplication",
        operatingSystem: "All",
        browserRequirements: "Requires WebRTC and Camera access",
        description: "Aplikasi coba kacamata online virtual try-on real-time berbasis AI face tracking untuk fitting frame kacamata secara akurat.",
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
        "@id": "https://lunareyewear.com/try-on#breadcrumb",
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
            name: "AR Try-On Kacamata",
            item: "https://lunareyewear.com/try-on",
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tryOnSchema) }}
      />
      {children}
    </>
  );
}

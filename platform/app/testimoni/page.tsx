import TestimoniClient from "./TestimoniClient";
import Navbar from "@/components/ui/Navbar";
import SiteFooter from "@/components/ui/SiteFooter";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ulasan Pelanggan | Lunar Eyewear Tegal",
  description:
    "Lihat ulasan pelanggan resmi Lunar Eyewear di Google Maps. Optik modern & terjangkau melayani seluruh Indonesia dan mancanegara.",
  openGraph: {
    title: "Ulasan Pelanggan | Lunar Eyewear Tegal",
    description:
      "Kunjungi profil Google Maps Lunar Eyewear Tegal untuk membaca pengalaman pengunjung dan ulasan terbaru.",
    url: "https://lunareyewear.com/testimoni",
    siteName: "Lunar Eyewear",
    images: [{ url: "/images/store/IMG_8804.webp", width: 1200, height: 800, alt: "Lunar Eyewear Tegal" }],
    locale: "id_ID",
    type: "website",
  },
  alternates: { canonical: "https://lunareyewear.com/testimoni" },
};

export default function TestimoniPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "Optician"],
        "@id": "https://lunareyewear.com/#organization",
        name: "Lunar Eyewear Tegal",
        url: "https://lunareyewear.com",
        image: "https://lunareyewear.com/images/store/IMG_8804.webp",
        telephone: "+62 852-5868-7315",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim.",
          addressLocality: "Kota Tegal",
          addressRegion: "Jawa Tengah",
          postalCode: "52125",
          addressCountry: "ID",
        },
      },
      {
        "@type": "BreadcrumbList",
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
            name: "Ulasan Pelanggan",
            item: "https://lunareyewear.com/testimoni",
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#0b1b35] flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <TestimoniClient />
      </main>
      <SiteFooter />
    </div>
  );
}

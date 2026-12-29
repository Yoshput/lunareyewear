import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/ui/Navbar";
import SoftlensClient from "./SoftlensClient";
import { SOFTLENS_SERIES_LIST, SoftlensSeries } from "@/lib/softlens";
import { getSoftlens } from "@/lib/db/repository";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Katalog Softlens Resmi Kemenkes RI",
  description:
    "Koleksi softlens warna natural, lensa kontak bening bulanan, serta cairan pembersih steril resmi berizin Kemenkes RI di Lunar Eyewear Tegal.",
  openGraph: {
    title: "Katalog Softlens Resmi Kemenkes RI | Lunar Eyewear",
    description:
      "Temukan lensa kontak nyaman untuk mata minus dan normal serta cairan steril resmi di Lunar Eyewear.",
    url: "https://lunareyewear.com/softlens",
    siteName: "Lunar Eyewear",
    locale: "id_ID",
    type: "website",
  },
  alternates: {
    canonical: "https://lunareyewear.com/softlens",
  },
};

export default async function SoftlensPage() {
  let seriesList: SoftlensSeries[] = SOFTLENS_SERIES_LIST;

  try {
    const liveItems = await getSoftlens({ onlyPublished: true });
    if (liveItems && liveItems.length > 0) {
      seriesList = liveItems as unknown as SoftlensSeries[];
    }
  } catch (err) {
    console.warn("Falling back to static softlens catalog:", err);
  }

  const softlensSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "@id": "https://lunareyewear.com/softlens#products",
        name: "Katalog Softlens dan Perawatan Lunar Eyewear",
        description:
          "Daftar softlens dan cairan pembersih steril resmi berizin Kemenkes RI di Lunar Eyewear.",
        itemListElement: seriesList.map((series, idx) => {
          const itemObj: Record<string, any> = {
            "@type": "Product",
            name: series.name,
            description: series.description,
            image: series.coverImage?.startsWith("http")
              ? series.coverImage
              : `https://lunareyewear.com${series.coverImage}`,
            category: series.category,
            brand: {
              "@type": "Brand",
              name: series.brand || "Lunar Eyewear",
            },
          };

          // Verified pricing only - zero fabrication
          if (typeof series.basePrice === "number" && series.basePrice > 0) {
            itemObj.offers = {
              "@type": "Offer",
              priceCurrency: "IDR",
              price: series.basePrice.toString(),
              availability: "https://schema.org/InStock",
            };
          }

          return {
            "@type": "ListItem",
            position: idx + 1,
            item: itemObj,
          };
        }),
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://lunareyewear.com/softlens#breadcrumb",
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
            name: "Katalog Softlens",
            item: "https://lunareyewear.com/softlens",
          },
        ],
      },
    ],
  };

  return (
    <main className="relative min-h-dvh w-full bg-[#f7f9fc] overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softlensSchema) }}
      />
      <Navbar />
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#f7f9fc] flex items-center justify-center text-sm font-semibold text-[#0b1b35]">
            Memuat Katalog Softlens...
          </div>
        }
      >
        <SoftlensClient initialSeries={seriesList} />
      </Suspense>
    </main>
  );
}

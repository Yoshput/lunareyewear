import { Metadata } from "next";
import { getPromos, getFeaturedPopupPromo } from "@/lib/db/repository";
import PromoMicrositeHeader from "@/components/promo/PromoMicrositeHeader";
import PromoMicrositeFooter from "@/components/promo/PromoMicrositeFooter";
import PromoMicrositeClient from "@/components/promo/PromoMicrositeClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Promo & Undian Resmi",
  description:
    "Portal promosi resmi Lunar Eyewear Tegal: penawaran frame, lensa, dan campaign terbaru.",
  alternates: {
    canonical: "https://promo.lunareyewear.com/",
  },
  openGraph: {
    title: "Promo & Undian Resmi | Lunar Eyewear",
    description:
      "Temukan penawaran spesial frame dan lensa terbaru dari Lunar Eyewear Tegal.",
    url: "https://promo.lunareyewear.com/",
    siteName: "Lunar Eyewear",
    locale: "id_ID",
    type: "website",
  },
};

export default async function PromoMicrositePage() {
  const [promos, featuredData] = await Promise.all([
    getPromos({ status: "published" }),
    getFeaturedPopupPromo(),
  ]);

  const featuredPromo = featuredData.promo;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E6] text-[#202923] selection:bg-[#10432F] selection:text-white">
      {/* Header */}
      <PromoMicrositeHeader />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        <PromoMicrositeClient
          initialPromos={promos}
          featuredPromo={featuredPromo}
        />
      </main>

      {/* Footer */}
      <PromoMicrositeFooter />
    </div>
  );
}
import { getMarketplaceSettings } from "@/lib/marketplace/repository";
import { Metadata } from "next";
import MarketplaceHeader from "@/components/marketplace/MarketplaceHeader";
import MarketplaceFooter from "@/components/marketplace/MarketplaceFooter";
import CustomerLiveChat from "@/components/marketplace/CustomerLiveChat";
import MarketplaceCartDrawer from "@/components/marketplace/MarketplaceCartDrawer";

export const metadata: Metadata = {
  title: "Marketplace",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  description:
    "Katalog belanja frame kacamata trendi, titanium, acetate dan paket lensa resep berkualitas langsung dari Lunar Eyewear. Tanpa ribet akun, pembayaran QRIS statis & transfer BCA resmi.",
  openGraph: {
    title: "Lunar Eyewear | Marketplace",
    description:
      "Temukan frame kacamata impianmu dan pasang lensa resep anti radiasi blueray, photochromic, dan antifog. Guest checkout aman, respon CS cepat via WhatsApp.",
    url: "https://lunareyewear.com/marketplace",
    siteName: "Lunar Eyewear Marketplace",
  },
};

export default async function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getMarketplaceSettings();
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9fc] font-sans text-isy-text-primary selection:bg-isy-green-bright selection:text-white relative">
      <MarketplaceHeader />
      <main className="flex-1 w-full">{children}</main>
      <CustomerLiveChat />
      <MarketplaceCartDrawer freeShippingThreshold={settings.freeShippingThreshold ?? 500000} />
      <MarketplaceFooter />
    </div>
  );
}

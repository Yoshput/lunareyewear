import { Metadata } from "next";
import { getAllLensOptions, getMarketplaceSettings } from "@/lib/marketplace/repository";
import MarketplaceCheckoutClient from "@/components/marketplace/MarketplaceCheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout Pesanan Kacamata | Lunar Eyewear Marketplace",
  description: "Guest checkout instan pesanan kacamata dan paket lensa resep resmi Lunar Eyewear.",
};

export default async function MarketplaceCheckoutPage() {
  const [lensOptions, settings] = await Promise.all([
    getAllLensOptions(),
    getMarketplaceSettings(),
  ]);

  return (
    <MarketplaceCheckoutClient
      lensOptions={lensOptions.filter(l=>l.isActive)}
      freeShippingThreshold={settings.freeShippingThreshold ?? 500000}
      csWhatsappNumber={settings.csWhatsappNumber || "6285258687315"}
      bcaAccountNumber={settings.bcaAccountNumber || "0462207903"}
      bcaAccountName={settings.bcaAccountName || "ERLINA SETIANI"}
      qrisImageUrl={settings.qrisImageUrl || "/marketplace/qris-lunar.svg"}
    />
  );
}

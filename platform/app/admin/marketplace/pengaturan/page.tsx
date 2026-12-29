import { requireStoreAdmin } from "@/lib/marketplace/admin";
import { Metadata } from "next";
import { getMarketplaceSettings } from "@/lib/marketplace/repository";
import AdminSettingsClient from "@/components/admin/marketplace/AdminSettingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan Toko Marketplace | Admin CMS Lunar Eyewear",
};

export default async function AdminMarketplaceSettingsPage() {
  await requireStoreAdmin(true);
  const settings = await getMarketplaceSettings();

  return <AdminSettingsClient initialSettings={settings} />;
}

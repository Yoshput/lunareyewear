import { requireStoreAdmin } from "@/lib/marketplace/admin";
import { Metadata } from "next";
import { getAllLensOptions } from "@/lib/marketplace/repository";
import AdminLensesClient from "@/components/admin/marketplace/AdminLensesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paket Lensa Resep | Admin CMS Lunar Eyewear",
};

export default async function AdminMarketplaceLensesPage() {
  await requireStoreAdmin();
  const lenses = await getAllLensOptions();

  return <AdminLensesClient initialLenses={lenses} />;
}

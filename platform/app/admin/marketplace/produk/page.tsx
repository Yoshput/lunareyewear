import { requireStoreAdmin } from "@/lib/marketplace/admin";
import { Metadata } from "next";
import { getMarketplaceProducts } from "@/lib/marketplace/repository";
import AdminProductsClient from "@/components/admin/marketplace/AdminProductsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produk & Varian Marketplace | Admin CMS Lunar Eyewear",
};

export default async function AdminMarketplaceProductsPage() {
  await requireStoreAdmin();
  const { products } = await getMarketplaceProducts({includeHidden:true});

  return <AdminProductsClient initialProducts={products} />;
}

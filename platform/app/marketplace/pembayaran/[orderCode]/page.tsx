import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMarketplaceOrderByToken, getMarketplaceSettings } from "@/lib/marketplace/repository";
import MarketplacePaymentClient from "@/components/marketplace/MarketplacePaymentClient";

export const dynamic = "force-dynamic";

interface PaymentPageProps {
  params: Promise<{ orderCode: string }>;
  searchParams?: Promise<{ token?: string }>;
}

export async function generateMetadata({
  params,
}: PaymentPageProps): Promise<Metadata> {
  const { orderCode } = await params;
  return {
    title: `Pembayaran Pesanan ${orderCode} | Lunar Eyewear Marketplace`,
  };
}

export default async function MarketplacePaymentPage({
  params, searchParams,
}: PaymentPageProps) {
  const { orderCode } = await params;
  const token = (await searchParams)?.token;
  if (!token) notFound();
  const [order, settings] = await Promise.all([
    getMarketplaceOrderByToken(orderCode,token),
    getMarketplaceSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const {adminNotes,checkoutId,...customerOrder} = order;
  return <MarketplacePaymentClient order={customerOrder} settings={settings} />;
}

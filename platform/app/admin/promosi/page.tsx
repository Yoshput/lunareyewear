import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth/session";
import { getPromos, getPromoPopupSettings } from "@/lib/db/repository";
import PromoListClient from "@/components/admin/promos/PromoListClient";

export const dynamic = "force-dynamic";

export default async function AdminPromosPage() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (session.user.role === "marketplace_cs") {
    redirect("/admin/marketplace");
  }

  const [promos, settings] = await Promise.all([
    getPromos(),
    getPromoPopupSettings(),
  ]);

  return <PromoListClient initialPromos={promos} initialSettings={settings} />;
}

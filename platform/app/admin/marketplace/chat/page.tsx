import { requireStoreAdmin } from "@/lib/marketplace/admin";
import { Metadata } from "next";
import { getChatSessions } from "@/lib/marketplace/chatRepository";
import AdminLiveChatClient from "@/components/admin/marketplace/AdminLiveChatClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Chat CS Marketplace | Admin Lunar Eyewear",
  description: "Layanan live chat interaktif real-time dengan pembeli toko online Lunar Eyewear.",
};

export default async function AdminMarketplaceChatPage() {
  await requireStoreAdmin();
  const sessions = await getChatSessions();
  return <AdminLiveChatClient initialSessions={sessions} />;
}

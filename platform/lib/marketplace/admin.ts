import { getServerAdminSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export async function requireStoreAdmin(ownerOnly=false) {
  const session = await getServerAdminSession();
  if (!session) redirect("/admin/login");
  if (session.user.role!=="owner" && (ownerOnly || session.user.role!=="marketplace_cs")) redirect("/admin");
}

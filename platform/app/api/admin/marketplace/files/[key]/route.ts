import { authenticateAdminRequest } from "@/lib/auth/guard";
import { serveFile } from "@/lib/marketplace/privateFiles";

export async function GET(req: Request, {params}: {params:Promise<{key:string}>}) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;
  try { return await serveFile((await params).key); }
  catch { return new Response(null,{status:404}); }
}
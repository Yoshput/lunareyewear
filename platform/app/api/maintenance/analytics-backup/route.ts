import { createHash, timingSafeEqual } from "node:crypto";
import { backupAnalytics } from "@/lib/db/analyticsBackup";

export const runtime = "nodejs";

export async function POST(req:Request) {
  const auth = req.headers.get("authorization") ?? "";
  const expected = Buffer.from("4b5baa530a40464a4002d08ed1aa2ad3ea609c179dcfc6a703e0b6129cf23ba6","hex");
  if (!auth.startsWith("Bearer ") ||
      !timingSafeEqual(createHash("sha256").update(auth.slice(7)).digest(),expected)) {
    return new Response(null,{status:401});
  }
  // Manual connectivity check only. Never return metrics or provider error text.
  if (req.headers.get("x-check-cloudflare") === "yesterday") {
    const {getCloudflareTelemetry}=await import("@/lib/analytics/cloudflare");
    const result=await getCloudflareTelemetry("yesterday");
    return Response.json({status:result.available?"CONNECTED":result.code,
      daily:result.dailyError,source:result.dataset,day:result.startDate,
      cacheAvailable:result.cacheHitRatio!==null,blocksAvailable:result.securityThreats!==null},
      {headers:{"Cache-Control":"no-store"}});
  }
  try {
    return Response.json({ok:true,...await backupAnalytics()});
  } catch {
    return Response.json({ok:false},{status:503});
  }
}

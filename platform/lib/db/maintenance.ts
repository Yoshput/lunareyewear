import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client } from "@/lib/r2Client";
import { remoteStore } from "@/lib/db/atomic";
import { backupAnalytics, backupBucket } from "@/lib/db/analyticsBackup";
import { getCloudflareTelemetry } from "@/lib/analytics/cloudflare";

// Run from the existing Node server, including on restart after a missed timer.
// Destination manifests use conditional creates, including across multiple workers.
export function startMaintenance() {
  if (!remoteStore()) return;
  let completed = "";
  let running = false;
  async function check() {
    const now = new Date(Date.now()+7*3600000);
    const day = now.toISOString().slice(0,10);
    if (running || completed===day || now.getUTCHours()*60+now.getUTCMinutes()<137) return;
    running=true;
    try {
      const [backup, analytics, week]=await Promise.allSettled([backupAnalytics(),getCloudflareTelemetry("yesterday"),getCloudflareTelemetry("7d")]);
      const report={
        checkedAt:new Date().toISOString(),
        backup:backup.status==="fulfilled"?backup.value:null,
        week:week.status==="fulfilled"?week.value:null,
        cloudflare:analytics.status==="fulfilled"?analytics.value:null
      };
      await getR2Client().send(new PutObjectCommand({
        Bucket:backupBucket, Key:"checks/"+day+".json",
        ContentType:"application/json",CacheControl:"private, no-store",
        Body:Buffer.from(JSON.stringify(report))
      }));
      if (report.backup) completed=day;
      else console.error("CMS backup verification failed");
    } catch {
      console.error("CMS maintenance report unavailable");
    } finally {
      running=false;
    }
  }
  setTimeout(check, 2000).unref();
  setInterval(check, 15*60_000).unref();
}

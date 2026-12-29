import { GetObjectCommand, ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import { createHash } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";
import { getR2Client, R2_BUCKET_NAME } from "@/lib/r2Client";
import { remoteStore } from "@/lib/db/atomic";

export const backupBucket = "isy-cms-backup-mxx9cbo7";
const required = ["db/analytics_events.json", "db/analytics_sessions.json", "db/antrian_bookings.json", "db/audit.json"];
const allowed = /^(db\/analytics_[\w-]+\.json|tryon\/\d{4}-\d{2}\/summary\.json)$/;
const digest = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
type Entry = {key:string; hash:string; bytes:number};
type Manifest = {day:string; capturedAt:string; files:Entry[]};

async function read(Bucket:string, Key:string) {
  const result = await getR2Client().send(new GetObjectCommand({Bucket, Key}));
  if (!result.Body) throw Error("Missing backup data");
  return Buffer.from(await result.Body.transformToByteArray());
}

async function create(Key:string, Body:Buffer) {
  try {
    await getR2Client().send(new PutObjectCommand({
      Bucket:backupBucket, Key, Body, IfNoneMatch:"*", CacheControl:"private, no-store"
    }));
  } catch (error) {
    if ((error as {$metadata?:{httpStatusCode:number}}).$metadata?.httpStatusCode !== 412) throw error;
  }
}

async function verify(entry:Entry) {
  if (!/^[a-f0-9]{64}$/.test(entry.hash)) throw Error("Invalid object identifier");
  const data = gunzipSync(await read(backupBucket, "objects/"+entry.hash+".json.gz"));
  if (data.length !== entry.bytes || digest(data) !== entry.hash) throw Error("Backup mismatch");
}

function validate(files:Entry[]) {
  const keys = new Set(files.map(f=>f.key));
  if (keys.size !== files.length || required.some(k=>!keys.has(k)) ||
      !files.some(f=>f.key.startsWith("db/analytics_v2_"))) throw Error("Incomplete snapshot");
}

export async function backupAnalytics() {
  if (!remoteStore() || R2_BUCKET_NAME === backupBucket) throw Error("Invalid storage configuration");
  const now = new Date();
  const day = new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
  const path = "daily/"+day+".json";
  const manifest = async ():Promise<Manifest> => JSON.parse((await read(backupBucket,path)).toString());
  let snapshot:Manifest;
  try {
    snapshot = await manifest();
  } catch (error) {
    if ((error as Error).name !== "NoSuchKey") throw error;
    const files:Entry[] = [];
    for (const Prefix of ["db/", "tryon/"]) {
      let token:string|undefined;
      do {
        const page = await getR2Client().send(new ListObjectsV2Command({
          Bucket:R2_BUCKET_NAME, Prefix, ContinuationToken:token
        }));
        for (const {Key:key} of page.Contents ?? []) {
          if (!key || !(required.includes(key) || allowed.test(key))) continue;
          const bytes = await read(R2_BUCKET_NAME,key);
          const value = JSON.parse(bytes.toString());
          if (!value || typeof value !== "object" || (key.startsWith("db/") && !Array.isArray(value))) {
            throw Error("Invalid collection");
          }
          const entry = {key, hash:digest(bytes), bytes:bytes.length};
          await create("objects/"+entry.hash+".json.gz",gzipSync(bytes));
          await verify(entry);
          files.push(entry);
        }
        token = page.NextContinuationToken;
      } while (token);
    }
    validate(files);
    await create(path,Buffer.from(JSON.stringify({day,capturedAt:now.toISOString(),files})));
    snapshot = await manifest();
  }
  if (snapshot.day !== day) throw Error("Wrong snapshot date");
  validate(snapshot.files);
  for (const entry of snapshot.files) await verify(entry);
  return {day, verified:snapshot.files.length};
}

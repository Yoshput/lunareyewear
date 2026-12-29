import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getR2Client, isR2Configured, R2_BUCKET_NAME } from "@/lib/r2Client";

function isLocalStorageMode(): boolean {
  return process.env.LUNAR_LOCAL_STORAGE?.trim() === "1";
}

export function getPersistentDir(): string | undefined {
  const raw = process.env.ISY_DATA_DIR?.trim();
  return raw ? path.resolve(raw) : undefined;
}

export const persistentDir = getPersistentDir();

function getStoreDirectory(): string {
  return getPersistentDir() || path.join(process.cwd(), "data", "store");
}

function isInsideDir(baseDir: string, candidateDir: string): boolean {
  const rel = path.relative(path.resolve(baseDir), path.resolve(candidateDir));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function isBundledStoreDir(candidateDir: string): boolean {
  return (
    isInsideDir(path.join(process.cwd(), "data", "store"), candidateDir) ||
    isInsideDir(path.join(process.cwd(), "platform", "data", "store"), candidateDir)
  );
}

export function remoteStore() {
  return !getPersistentDir() && !isLocalStorageMode() && isR2Configured();
}

// Runtime analytics and bookings must never silently switch to a release's bundled data.
export function requirePersistentStorage() {
  if (process.env.NODE_ENV !== "production" || remoteStore()) return;
  const configuredDir = getPersistentDir();
  if (configuredDir && !isBundledStoreDir(configuredDir)) return;
  const targetDir = getStoreDirectory();
  if (isLocalStorageMode() && !isBundledStoreDir(targetDir)) return;
  throw Error("Penyimpanan permanen belum tersedia. Periksa R2 atau ISY_DATA_DIR di luar folder data bawaan.");
}

function checkCollection(name: string) {
  if (name.startsWith("analytics_") || ["antrian_bookings", "users", "audit", "sessions"].includes(name)) {
    requirePersistentStorage();
  }
}

type Version<T> = { data: T; etag?: string };
async function load<T>(name: string, bucket: string): Promise<Version<T> | null> {
  checkCollection(name);
  try {
    if (!remoteStore()) {
      const raw = await fs.readFile(path.join(getStoreDirectory(), name + ".json"), "utf8");
      return {data: JSON.parse(raw)};
    }
    const result = await getR2Client().send(new GetObjectCommand({Bucket: bucket, Key: "db/" + name + ".json"}));
    if (!result.Body || !result.ETag) throw Error("Respons penyimpanan tidak lengkap.");
    return {data: JSON.parse(await result.Body.transformToString()), etag: result.ETag};
  } catch (error) {
    const e = error as {code?: string; name?: string};
    if (e.code === "ENOENT" || e.name === "NoSuchKey") return null;
    throw error;
  }
}

export async function readData<T>(name: string, fallback: T, bucket = R2_BUCKET_NAME): Promise<T> {
  const result = await load<T>(name, bucket);
  return result ? result.data : structuredClone(fallback);
}

// Re-run only pure mutations on a version conflict. A single conditional
// object write (or local rename) publishes all changes together.
export async function mutateData<T, R>(name: string, initial: () => Promise<T>,
  change: (data: T) => R, bucket = R2_BUCKET_NAME): Promise<R> {
  checkCollection(name);
  const directory = getStoreDirectory();
  const file = path.join(directory, name + ".json");
  const lock = file + ".lock";
  if (!remoteStore()) await fs.mkdir(directory, {recursive:true});
  for (let retry = 0; retry < 24; retry++) {
    let held = false;
    try {
      if (!remoteStore()) {
        await fs.mkdir(lock);
        held = true;
      }
      const version = await load<T>(name, bucket);
      const data = version ? version.data : await initial();
      const value = change(data);
      const body = JSON.stringify(data);
      if (remoteStore()) {
        await getR2Client().send(new PutObjectCommand({
          Bucket: bucket, Key: "db/" + name + ".json", Body: body,
          ContentType: "application/json", CacheControl: "private, no-store",
          ...(version ? {IfMatch:version.etag} : {IfNoneMatch:"*"}),
        }));
      } else {
        const tmp = file + "." + randomUUID() + ".tmp";
        try {
          await fs.writeFile(tmp, body, {mode:0o600, flag:"wx"});
          await fs.rename(tmp, file);
        } finally { await fs.unlink(tmp).catch(() => {}); }
      }
      return value;
    } catch (error) {
      const e = error as {code?: string; $metadata?: {httpStatusCode?: number}};
      if (e.code !== "EEXIST" && ![409,412].includes(e.$metadata?.httpStatusCode || 0)) throw error;
    } finally {
      if (held) await fs.rmdir(lock);
    }
    await new Promise(resolve => setTimeout(resolve, 15 + Math.random() * 35 * (retry+1)));
  }
  throw Error("Penyimpanan sibuk. Silakan ulangi.");
}

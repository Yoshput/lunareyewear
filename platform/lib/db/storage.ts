import fs from "fs";
import path from "path";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, isR2Configured } from "@/lib/r2Client";

function getStoreDir(): string {
  const configured = process.env.ISY_DATA_DIR?.trim();
  return configured ? path.resolve(configured) : path.join(process.cwd(), "data", "store");
}

function shouldUseR2(): boolean {
  return (
    isR2Configured() &&
    !process.env.ISY_DATA_DIR?.trim() &&
    process.env.LUNAR_LOCAL_STORAGE?.trim() !== "1"
  );
}

export const STORE_DIR = getStoreDir();

// Fast in-memory cache for read-heavy public collections; bypass for auth/real-time admin collections
const STORE_MEMORY_CACHE = new Map<string, { data: any; expiresAt: number }>();
const STORE_CACHE_TTL_MS = 60 * 1000; // 60 seconds cache TTL (reduces R2 & Fluid CPU usage)
const NO_CACHE_COLLECTIONS = new Set([
  "sessions",
  "marketplace_settings",
  "marketplace_lenses",
  "users",
  "catalog_photo_records",
  "antrian_bookings",
  "tryon_3d_models",
  "tryon_calibration_feedback",
]);

export function invalidateStoreCache(collectionName?: string) {
  if (collectionName) {
    STORE_MEMORY_CACHE.delete(collectionName);
  } else {
    STORE_MEMORY_CACHE.clear();
  }
}

function getStorageBucket(): string {
  return (
    process.env.R2_BUCKET_NAME?.trim() ||
    process.env.R2_SPONSOR_BUCKET_NAME?.trim() ||
    "lunar-eyewear-storage"
  );
}

/**
 * Read persistent JSON data from Cloudflare R2 (production) or local store (development).
 * Leverages memory caching for ultra-fast (sub-millisecond) reads.
 */
export async function readStore<T>(collectionName: string, defaultValue: T): Promise<T> {
  const bypassCache = NO_CACHE_COLLECTIONS.has(collectionName);

  // 0. Instant in-memory cache check (skip for auth/real-time admin collections)
  if (!bypassCache) {
    const now = Date.now();
    const cached = STORE_MEMORY_CACHE.get(collectionName);
    if (cached && now < cached.expiresAt) {
      return cached.data as T;
    }
  }

  const r2Key = `db/${collectionName}.json`;
  const storeDir = getStoreDir();
  const localFile = path.join(storeDir, `${collectionName}.json`);

  let resultData: T | null = null;

  // 1. Try reading from Cloudflare R2
  if (shouldUseR2()) {
    try {
      const client = getR2Client();
      const cmd = new GetObjectCommand({
        Bucket: getStorageBucket(),
        Key: r2Key,
      });
      const res = await client.send(cmd);
      const body = await res.Body?.transformToString();
      if (body) {
        resultData = JSON.parse(body) as T;
      }
    } catch (r2Err: any) {
      if (collectionName.startsWith("marketplace_")) {
        if (r2Err.name === "NoSuchKey") return structuredClone(defaultValue);
        throw r2Err;
      }
      if (r2Err.name !== "NoSuchKey" && r2Err.Code !== "NoSuchKey") {
        console.warn(`R2 store read failed for ${collectionName}:`, r2Err.message);
      }
    }
  }

  // 2. Fallback to local filesystem
  if (resultData === null) {
    try {
      if (!fs.existsSync(localFile)) {
        resultData = defaultValue;
      } else {
        const raw = fs.readFileSync(localFile, "utf-8");
        resultData = JSON.parse(raw) as T;
      }
    } catch (err) {
      if (collectionName.startsWith("marketplace_")) throw err;
      console.error(`Error reading local store for ${collectionName}:`, err);
      resultData = defaultValue;
    }
  }

  // Cache result in memory only for cacheable collections
  if (resultData !== null && !bypassCache) {
    STORE_MEMORY_CACHE.set(collectionName, {
      data: resultData,
      expiresAt: Date.now() + STORE_CACHE_TTL_MS,
    });
  }

  return resultData ?? defaultValue;
}

/**
 * Write persistent JSON data to Cloudflare R2 (production) and local store (development).
 */
export async function writeStore<T>(collectionName: string, data: T): Promise<void> {
  invalidateStoreCache(collectionName);
  const jsonContent = JSON.stringify(data, null, 2);
  const r2Key = `db/${collectionName}.json`;
  const storeDir = getStoreDir();
  const localFile = path.join(storeDir, `${collectionName}.json`);
  const useR2 = shouldUseR2();

  let r2Error: Error | null = null;

  // 1. Save to Cloudflare R2
  if (useR2) {
    try {
      const client = getR2Client();
      const cmd = new PutObjectCommand({
        Bucket: getStorageBucket(),
        Key: r2Key,
        Body: jsonContent,
        ContentType: "application/json",
        CacheControl: "no-store",
      });
      await client.send(cmd);
    } catch (r2Err: any) {
      r2Error = r2Err instanceof Error ? r2Err : new Error(String(r2Err));
      console.error(`R2 store write failed for ${collectionName}:`, r2Err.message);
    }
  }

  // 2. Save to local filesystem
  let localSaved = false;
  try {
    if (!fs.existsSync(storeDir)) {
      fs.mkdirSync(storeDir, { recursive: true });
    }
    fs.writeFileSync(localFile, jsonContent, "utf-8");
    localSaved = true;
  } catch (fsErr: any) {
    // Expected on read-only environments
    if (!useR2) {
      throw new Error(`Gagal menulis penyimpanan lokal untuk ${collectionName}: ${fsErr?.message || fsErr}`);
    }
  }

  // Reject silent failure in production if R2 is configured and active but failed to write
  if (useR2 && r2Error) {
    if (process.env.NODE_ENV === "production" || !localSaved) {
      throw new Error(`Gagal menyimpan data permanen ke Cloudflare R2 (${collectionName}): ${r2Error.message}`);
    }
  }
  invalidateStoreCache(collectionName);
}

import fs from "fs";
import path from "path";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, isR2Configured, deleteObjectFromR2 } from "@/lib/r2Client";
import { persistentDir } from "@/lib/db/atomic";

export interface SponsorshipItem {
  id: string;
  nama: string;
  instansi: string;
  whatsapp: string;
  email: string;
  cabang: string;
  namaKegiatan: string;
  tanggalKegiatan: string;
  targetPeserta: string;
  resumeKegiatan: string;
  bentukSponsor: string[];
  proposalUrl: string;
  status: "Menunggu Review" | "Dalam Proses" | "Disetujui" | "Ditolak";
  catatanInternal?: string;
  createdAt: string;
}

const STORE_DIR = persistentDir || path.join(process.cwd(), "data");
const DATA_FILE = path.join(STORE_DIR, "sponsorships.json");
const R2_DB_KEY = "data/sponsorships.json";

export function getProposalsDir(): string {
  return path.join(STORE_DIR, "proposals");
}

function getSponsorBucket(): string {
  return process.env.R2_SPONSOR_BUCKET_NAME?.trim() || "lunar-sponsor-storage";
}

// Helper to read sponsorships from Cloudflare R2 or local persistent store
export async function readSponsorships(): Promise<SponsorshipItem[]> {
  if (!persistentDir && isR2Configured()) {
    try {
      const client = getR2Client();
      const cmd = new GetObjectCommand({
        Bucket: getSponsorBucket(),
        Key: R2_DB_KEY,
      });
      const res = await client.send(cmd);
      const text = await res.Body?.transformToString();
      if (text) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (r2Err: unknown) {
      const err = r2Err as { name?: string; Code?: string; message?: string };
      if (err.name === "NoSuchKey" || err.Code === "NoSuchKey") {
        return [];
      }
      console.warn("R2 database read failed, falling back to local store:", err.message);
    }
  }

  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading local sponsorships.json:", err);
    return [];
  }
}

// Helper to write sponsorships to Cloudflare R2 and local persistent store
export async function writeSponsorships(items: SponsorshipItem[]): Promise<void> {
  const jsonContent = JSON.stringify(items, null, 2);

  if (!persistentDir && isR2Configured()) {
    try {
      const client = getR2Client();
      const cmd = new PutObjectCommand({
        Bucket: getSponsorBucket(),
        Key: R2_DB_KEY,
        Body: jsonContent,
        ContentType: "application/json",
      });
      await client.send(cmd);
    } catch (r2Err: unknown) {
      const err = r2Err as { message?: string };
      console.error("R2 database write failed:", err.message);
    }
  }

  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpFile, jsonContent, "utf-8");
    fs.renameSync(tmpFile, DATA_FILE);
  } catch {
    // Expected on read-only serverless filesystems when R2 is active
  }
}

// Optional sync to Google Sheets via Webhook URL if configured
export async function syncToGoogleSheet(item: SponsorshipItem) {
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        timestamp: item.createdAt,
        nama: item.nama,
        instansi: item.instansi,
        whatsapp: item.whatsapp,
        email: item.email,
        cabang: item.cabang,
        namaKegiatan: item.namaKegiatan,
        tanggalKegiatan: item.tanggalKegiatan,
        targetPeserta: item.targetPeserta,
        bentukSponsor: item.bentukSponsor.join(", "),
        resumeKegiatan: item.resumeKegiatan,
        proposalUrl: item.proposalUrl,
        status: item.status,
      }),
    });
  } catch (e) {
    console.warn("Failed to sync to Google Sheet webhook:", e);
  }
}

/**
 * Check if a sponsorship proposal has expired (Hari H acara sudah terlewati).
 */
export function isProposalExpired(item: SponsorshipItem): boolean {
  if (!item.tanggalKegiatan) return false;
  try {
    const cleanDate = item.tanggalKegiatan.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      const endOfDay = new Date(`${cleanDate}T23:59:59+07:00`).getTime();
      if (!isNaN(endOfDay)) {
        return Date.now() > endOfDay;
      }
    }
    const parsed = new Date(cleanDate).getTime();
    if (!isNaN(parsed)) {
      return Date.now() > parsed + 24 * 60 * 60 * 1000;
    }
  } catch {
    // Keep safe if unparseable date
  }
  return false;
}

/**
 * Delete a proposal PDF file from Cloudflare R2 or local persistent store.
 */
export async function deleteSponsorshipFile(proposalUrl: string): Promise<boolean> {
  if (!proposalUrl) return false;
  const cleanUrl = proposalUrl.trim();
  const bucket = getSponsorBucket();

  if (cleanUrl.startsWith("/api/sponsor/file/")) {
    const safeName = path.basename(cleanUrl);
    try {
      const localPath = path.join(getProposalsDir(), safeName);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    } catch (e) {
      console.warn(`Local proposal delete failed for ${safeName}:`, e);
    }
    return true;
  }

  if (cleanUrl.includes("proposals/") && !cleanUrl.startsWith("/uploads/proposals/")) {
    const key = cleanUrl.substring(cleanUrl.indexOf("proposals/"));
    try {
      await deleteObjectFromR2(key, bucket);
    } catch (e) {
      console.warn(`R2 delete failed for key ${key}:`, e);
    }
  }

  if (cleanUrl.startsWith("/uploads/proposals/")) {
    try {
      const localPath = path.join(process.cwd(), "public", cleanUrl.replace(/^\//, ""));
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    } catch (e) {
      console.warn(`Legacy local file delete failed for ${cleanUrl}:`, e);
    }
  }

  return true;
}

/**
 * Automatically prune expired sponsorship proposals whose event date has passed.
 */
export async function pruneExpiredSponsorships(): Promise<{
  removedCount: number;
  remainingCount: number;
  removedItems: { id: string; namaKegiatan: string; tanggalKegiatan: string }[];
}> {
  const items = await readSponsorships();
  const activeItems: SponsorshipItem[] = [];
  const expiredItems: SponsorshipItem[] = [];

  for (const item of items) {
    if (isProposalExpired(item)) {
      expiredItems.push(item);
    } else {
      activeItems.push(item);
    }
  }

  if (expiredItems.length === 0) {
    return {
      removedCount: 0,
      remainingCount: items.length,
      removedItems: [],
    };
  }

  for (const expired of expiredItems) {
    if (expired.proposalUrl) {
      await deleteSponsorshipFile(expired.proposalUrl);
    }
  }

  await writeSponsorships(activeItems);

  return {
    removedCount: expiredItems.length,
    remainingCount: activeItems.length,
    removedItems: expiredItems.map((e) => ({
      id: e.id,
      namaKegiatan: e.namaKegiatan,
      tanggalKegiatan: e.tanggalKegiatan,
    })),
  };
}

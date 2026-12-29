import fs from "node:fs";
import path from "node:path";

const ALLOWED_EXTENSIONS: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
};

export function getLocalMediaRoot(): string {
  const configured = process.env.LUNAR_MEDIA_DIR?.trim();
  if (configured) return path.resolve(configured);
  return path.resolve(process.cwd(), "..", ".lunar-data", "platform-media");
}

export function resolveSafeMediaPath(relativeSegments: string[]): {
  fullPath: string;
  mimeType: string;
} | null {
  if (!relativeSegments.length) return null;
  const cleaned = relativeSegments.map((s) => s.trim()).filter(Boolean);
  if (cleaned.length !== relativeSegments.length) return null;
  if (cleaned.some((s) => s === "." || s === ".." || s.includes("\\") || s.includes("\0"))) {
    return null;
  }

  const root = getLocalMediaRoot();
  const fullPath = path.resolve(root, ...cleaned);
  const rel = path.relative(root, fullPath);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const mimeType = ALLOWED_EXTENSIONS[ext];
  if (!mimeType) return null;

  return { fullPath, mimeType };
}

export function writeLocalMediaFile(relativeKey: string, buffer: Buffer): string {
  const segments = relativeKey.replace(/^\/+/, "").split("/").filter(Boolean);
  const resolved = resolveSafeMediaPath(segments);
  if (!resolved) {
    throw new Error("Invalid media storage path.");
  }
  fs.mkdirSync(path.dirname(resolved.fullPath), { recursive: true });
  fs.writeFileSync(resolved.fullPath, buffer);
  return `/api/media/${segments.map(encodeURIComponent).join("/")}`;
}

export function readLocalMediaFile(relativeKey: string): {
  buffer: Buffer;
  mimeType: string;
} | null {
  const segments = relativeKey.replace(/^\/+/, "").split("/").filter(Boolean);
  const resolved = resolveSafeMediaPath(segments);
  if (!resolved || !fs.existsSync(resolved.fullPath)) return null;
  const stat = fs.statSync(resolved.fullPath);
  if (!stat.isFile()) return null;
  return {
    buffer: fs.readFileSync(resolved.fullPath),
    mimeType: resolved.mimeType,
  };
}

export function deleteLocalMediaFile(relativeKey: string): boolean {
  const segments = relativeKey.replace(/^\/+/, "").split("/").filter(Boolean);
  const resolved = resolveSafeMediaPath(segments);
  if (!resolved || !fs.existsSync(resolved.fullPath)) return false;
  try {
    fs.unlinkSync(resolved.fullPath);
    return true;
  } catch {
    return false;
  }
}

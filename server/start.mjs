import express from "express";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import cms from "./cms.mjs";
import { isPlatformPath } from "./platformRoutes.mjs";

const PORT = Number(process.env.PORT || 5174);
const HOST = process.env.HOST || "0.0.0.0";
const PLATFORM_DIR = path.resolve("platform");
const bootStartedAt = Date.now();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

const COMPRESSIBLE_EXT = new Set(Object.keys(MIME_TYPES));
const compressedCache = new Map();

const BASE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: mediastream:",
  "connect-src 'self' blob: data: https: wss:",
  "worker-src 'self' blob:",
  "frame-src 'self' https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const apiBuckets = new Map();
function allowApiRequest(req) {
  const cfIp = String(req.headers["cf-connecting-ip"] || "").trim();
  const realIp = String(req.headers["x-real-ip"] || "").trim();
  const xff = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = cfIp || realIp || xff || req.socket.remoteAddress || "127.0.0.1";
  const now = Date.now();
  if (apiBuckets.size > 5000) {
    for (const [k, v] of apiBuckets) {
      if (v.resetAt <= now) apiBuckets.delete(k);
    }
  }
  const windowMs = 60 * 1000;
  const maxReqs = 180;
  const cur = apiBuckets.get(ip);
  if (!cur || cur.resetAt <= now) {
    apiBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (cur.count >= maxReqs) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((cur.resetAt - now) / 1000)) };
  }
  cur.count += 1;
  return { ok: true, retryAfter: 0 };
}

function serveCompressedDist(distRoot) {
  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const urlPath = (req.path || "/").replace(/\/+$/, "") || "/index.html";
    const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    const abs = path.resolve(distRoot, rel);
    if (!abs.startsWith(distRoot)) return next();

    const ext = path.extname(abs).toLowerCase();
    if (!COMPRESSIBLE_EXT.has(ext) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      return next();
    }

    const ae = String(req.headers["accept-encoding"] || "");
    const encoding = ae.includes("br") ? "br" : ae.includes("gzip") ? "gzip" : null;
    if (!encoding) return next();

    const cacheKey = `${abs}:${encoding}`;
    let entry = compressedCache.get(cacheKey);
    const stat = fs.statSync(abs);

    if (!entry || entry.mtimeMs !== stat.mtimeMs) {
      const raw = fs.readFileSync(abs);
      const body =
        encoding === "br"
          ? zlib.brotliCompressSync(raw, {
              params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
            })
          : zlib.gzipSync(raw, { level: 6 });
      entry = { mtimeMs: stat.mtimeMs, body };
      compressedCache.set(cacheKey, entry);
    }

    res.setHeader("Content-Type", MIME_TYPES[ext]);
    res.setHeader("Content-Encoding", encoding);
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (urlPath.startsWith("/assets/")) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    } else if (ext === ".html") {
      res.setHeader("Cache-Control", "no-cache");
    } else {
      res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    }
    res.setHeader("Content-Length", entry.body.length);
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).send(entry.body);
  };
}

let platformReady = false;
let platformLastError = null;
let nextHandle = null;

function resolveEnvDir(val) {
  const trimmed = val?.trim();
  if (!trimmed) return undefined;
  return path.isAbsolute(trimmed) ? trimmed : path.resolve(trimmed);
}

async function initInProcessPlatform() {
  const nextPkgPath = path.join(PLATFORM_DIR, "package.json");
  const buildIdPath = path.join(PLATFORM_DIR, ".next", "BUILD_ID");
  if (!fs.existsSync(nextPkgPath) || !fs.existsSync(buildIdPath)) {
    platformLastError = `missing_artifacts(pkg=${fs.existsSync(nextPkgPath)},buildId=${fs.existsSync(buildIdPath)})`;
    console.error("[lunar-platform]", platformLastError);
    return;
  }

  // Ensure relative storage paths always resolve to repo root even inside Next.js routes,
  // and default cleanly to .lunar-data on Hostinger/local single-server hosting when R2 is unused.
  const hasR2 = Boolean(
    process.env.R2_ACCOUNT_ID?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim(),
  );
  const dataDir =
    resolveEnvDir(process.env.ISY_DATA_DIR) ||
    (!hasR2 ? path.resolve(".lunar-data", "platform-store") : undefined);
  const mediaDir =
    resolveEnvDir(process.env.LUNAR_MEDIA_DIR) ||
    (!hasR2 ? path.resolve(".lunar-data", "media") : undefined);
  if (dataDir) process.env.ISY_DATA_DIR = dataDir;
  if (mediaDir) process.env.LUNAR_MEDIA_DIR = mediaDir;
  if (!hasR2 && !process.env.LUNAR_LOCAL_STORAGE) {
    process.env.LUNAR_LOCAL_STORAGE = "1";
  }
  if (!process.env.NEXT_PUBLIC_SITE_URL) {
    process.env.NEXT_PUBLIC_SITE_URL = "https://lunareyewear.com";
  }

  try {
    const requireFromPlatform = createRequire(nextPkgPath);
    const nextFactory = requireFromPlatform("next");
    const nextApp = nextFactory({
      dev: false,
      dir: PLATFORM_DIR,
      hostname: "127.0.0.1",
      port: PORT,
    });
    await nextApp.prepare();
    nextHandle = nextApp.getRequestHandler();
    platformReady = true;
    platformLastError = null;
    console.log("[lunar-platform] Next.js ready in-process (single port, zero spawn).");
  } catch (err) {
    platformReady = false;
    platformLastError = err instanceof Error ? err.message : String(err);
    console.error("[lunar-platform] In-process init error:", platformLastError);
  }
}

async function main() {
  const distRoot = path.resolve("dist");
  console.log(
    `[lunar] Booting unified in-process server PORT=${PORT} HOST=${HOST} dist=${fs.existsSync(path.join(distRoot, "index.html"))} next=${fs.existsSync(path.join(PLATFORM_DIR, ".next", "BUILD_ID"))}`,
  );

  // Start Next.js preparation immediately in-process (shares single port with Express)
  const platformInitPromise = initInProcessPlatform();

  const app = express();
  app.disable("x-powered-by");

  // Global production security headers (CSP tuned for Three.js, MediaPipe WASM, webcam, Maps)
  app.use((req, res, next) => {
    const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    const isHttps = req.secure || proto === "https";
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(self), microphone=(), geolocation=(self), payment=()",
    );
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader(
      "Content-Security-Policy",
      isHttps ? `${BASE_CSP}; upgrade-insecure-requests` : BASE_CSP,
    );
    if (isHttps) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  // Lightweight edge rate limit for /api/* routes
  app.use("/api", (req, res, next) => {
    const check = allowApiRequest(req);
    if (!check.ok) {
      res.setHeader("Retry-After", String(check.retryAfter));
      return res.status(429).json({ error: "Terlalu banyak permintaan. Coba sebentar lagi." });
    }
    next();
  });

  // Never expose local admin data, env files, git metadata, or server source via static routes
  app.use((req, res, next) => {
    let decoded = req.originalUrl || "";
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      return res.status(400).end();
    }
    const lower = decoded.toLowerCase();
    if (
      lower.includes(".lunar-data") ||
      lower.includes(".env") ||
      lower.includes("/.git") ||
      lower.startsWith("/server/") ||
      lower.startsWith("/platform/")
    ) {
      return res.status(404).end();
    }
    next();
  });

  // Instant healthcheck endpoint
  app.get("/__health", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      ok: true,
      mode: "in-process",
      port: PORT,
      platformReady,
      platformLastError,
      nextBuildIdExists: fs.existsSync(path.join(PLATFORM_DIR, ".next", "BUILD_ID")),
      distReady: fs.existsSync(path.join(distRoot, "index.html")),
      uptimeSec: Math.round((Date.now() - bootStartedAt) / 1000),
    });
  });

  // Legacy/standalone landing CMS fallback
  app.use("/api/lunar", cms);

  // Instant HTTP 302 redirect to /admin/login for unauthenticated browser visits to /admin*
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const pathname = (req.originalUrl || "").split("?")[0] || "/";
    if (
      (pathname === "/admin" || pathname.startsWith("/admin/")) &&
      pathname !== "/admin/login" &&
      !req.headers["rsc"] &&
      !req.headers["next-router-state-tree"]
    ) {
      const cookieHeader = String(req.headers.cookie || "");
      const hasSessionCookie = /(?:^|;\s*)lunar_admin_session=[^;\s]+/.test(cookieHeader);
      if (!hasSessionCookie) {
        res.setHeader("Cache-Control", "no-store");
        return res.redirect(302, "/admin/login");
      }
    }
    return next();
  });

  // Handle Next.js routes directly in-process (zero second port, zero spawn, Hostinger-safe)
  app.use((req, res, next) => {
    if (!isPlatformPath(req.originalUrl)) {
      return next();
    }
    Promise.resolve(platformInitPromise)
      .then(() => {
        if (!nextHandle) {
          return res.status(503).json({
            error: "Lunar platform unavailable.",
            reason: platformLastError || "not_initialized",
          });
        }
        return nextHandle(req, res);
      })
      .catch((err) => {
        console.error("[lunar-next] Request error:", req.originalUrl, err?.message || err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Internal server error" });
        }
      });
  });

  app.use(serveCompressedDist(distRoot));
  app.use(
    express.static(distRoot, {
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        if (/\.glb$/i.test(filePath)) {
          res.setHeader("Content-Type", "model/gltf-binary");
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (/\.(webp|png|jpe?g|avif|woff2?|svg)$/i.test(filePath)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, stale-while-revalidate=86400");
        }
      },
    }),
  );

  // SPA fallback (compressed index.html)
  app.use((req, res) => {
    const indexPath = path.resolve(distRoot, "index.html");
    const ae = String(req.headers["accept-encoding"] || "");
    const encoding = ae.includes("br") ? "br" : ae.includes("gzip") ? "gzip" : null;
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (!encoding) return res.sendFile(indexPath);
    const cacheKey = `${indexPath}:${encoding}`;
    const stat = fs.statSync(indexPath);
    let entry = compressedCache.get(cacheKey);
    if (!entry || entry.mtimeMs !== stat.mtimeMs) {
      const raw = fs.readFileSync(indexPath);
      const body =
        encoding === "br"
          ? zlib.brotliCompressSync(raw, {
              params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
            })
          : zlib.gzipSync(raw, { level: 6 });
      entry = { mtimeMs: stat.mtimeMs, body };
      compressedCache.set(cacheKey, entry);
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Content-Encoding", encoding);
    res.setHeader("Vary", "Accept-Encoding");
    return res.status(200).send(entry.body);
  });

  const server = app.listen(PORT, HOST, () => {
    console.log(`Lunar Eyewear unified server ready at http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main();

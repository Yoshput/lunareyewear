import express from "express";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { spawn } from "node:child_process";
import cms from "./cms.mjs";
import { isPlatformPath } from "./platformRoutes.mjs";

const PORT = Number(process.env.PORT || 5174);
const PLATFORM_HOST = "127.0.0.1";
const requestedPlatformPort = Number(process.env.LUNAR_PLATFORM_PORT || 5180);
const PLATFORM_PORT =
  requestedPlatformPort === PORT ? PORT + 1 : requestedPlatformPort;
const EXTERNAL_PLATFORM = process.env.LUNAR_EXTERNAL_PLATFORM === "1";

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

let platformReady = EXTERNAL_PLATFORM;
let platformSpawned = EXTERNAL_PLATFORM;
let platformExitCode = null;
let platformLastError = null;
let platformRestarts = 0;
let shuttingDown = false;
const bootStartedAt = Date.now();
const MAX_PLATFORM_RESTARTS = 3;

function startPlatformServer() {
  const nextBin = path.resolve("platform/node_modules/next/dist/bin/next");
  const buildIdPath = path.resolve("platform/.next/BUILD_ID");
  if (!fs.existsSync(nextBin) || !fs.existsSync(buildIdPath)) {
    platformLastError = `missing_artifacts(nextBin=${fs.existsSync(nextBin)},buildId=${fs.existsSync(buildIdPath)})`;
    console.error(
      `[lunar-platform] Missing platform build or dependencies. nextBin=${fs.existsSync(nextBin)} buildId=${fs.existsSync(buildIdPath)}`,
    );
    return null;
  }
  const resolveEnvDir = (val) => {
    const trimmed = val?.trim();
    if (!trimmed) return undefined;
    return path.isAbsolute(trimmed) ? trimmed : path.resolve(trimmed);
  };
  const childEnv = {
    ...process.env,
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:${PORT}`,
  };
  // Prevent Next.js from colliding with Express PORT
  delete childEnv.PORT;
  delete childEnv.HOST;
  const dataDir = resolveEnvDir(process.env.ISY_DATA_DIR);
  const mediaDir = resolveEnvDir(process.env.LUNAR_MEDIA_DIR);
  if (dataDir) childEnv.ISY_DATA_DIR = dataDir;
  if (mediaDir) childEnv.LUNAR_MEDIA_DIR = mediaDir;
  console.log(
    `[lunar-platform] Starting Next.js on http://${PLATFORM_HOST}:${PLATFORM_PORT} ...`,
  );
  platformSpawned = true;
  platformExitCode = null;
  const child = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", PLATFORM_HOST, "--port", String(PLATFORM_PORT)],
    {
      cwd: path.resolve("platform"),
      stdio: "inherit",
      env: childEnv,
    },
  );
  child.on("error", (err) => {
    platformReady = false;
    platformLastError = `spawn_error:${err.message}`;
    console.error("[lunar-platform] Failed to spawn Next.js:", err.message);
  });
  child.on("exit", (code, signal) => {
    platformReady = false;
    platformExitCode = code;
    platformLastError = `exit:code=${code},signal=${signal}`;
    console.error(`[lunar-platform] exited with code=${code} signal=${signal}`);
    if (!shuttingDown && !EXTERNAL_PLATFORM && platformRestarts < MAX_PLATFORM_RESTARTS) {
      platformRestarts += 1;
      console.log(`[lunar-platform] Restarting (attempt ${platformRestarts}/${MAX_PLATFORM_RESTARTS})...`);
      setTimeout(() => {
        if (!shuttingDown) {
          startPlatformServer();
        }
      }, 2000);
    }
  });
  return child;
}

function probePlatformOnce() {
  return new Promise((resolve) => {
    const req = http.get(
      { host: PLATFORM_HOST, port: PLATFORM_PORT, path: "/robots.txt", timeout: 2000 },
      (res) => {
        res.resume();
        resolve(Boolean(res.statusCode && res.statusCode < 500));
      },
    );
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function monitorPlatformReadiness() {
  while (!shuttingDown) {
    const ok = await probePlatformOnce();
    if (ok) {
      if (!platformReady) {
        platformReady = true;
        platformLastError = null;
        console.log(`[lunar-platform] Ready on http://${PLATFORM_HOST}:${PLATFORM_PORT}`);
      }
      await new Promise((r) => setTimeout(r, 8000));
    } else {
      platformReady = false;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

async function waitBrieflyForPlatform(maxMs = 15000) {
  if (platformReady) return true;
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline && !shuttingDown) {
    if (await probePlatformOnce()) {
      platformReady = true;
      return true;
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  return false;
}

async function proxyToPlatform(req, res) {
  if (!platformReady) {
    await waitBrieflyForPlatform(15000);
  }
  const headers = {
    ...req.headers,
    host: req.headers.host || `localhost:${PORT}`,
    "x-forwarded-host": req.headers.host || `localhost:${PORT}`,
    "x-forwarded-proto": req.headers["x-forwarded-proto"] || req.protocol || "http",
  };
  const proxyReq = http.request(
    {
      hostname: PLATFORM_HOST,
      port: PLATFORM_PORT,
      path: req.originalUrl,
      method: req.method,
      headers,
      timeout: 25000,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    },
  );

  proxyReq.on("timeout", () => {
    console.error("[lunar-proxy] Upstream timeout:", req.originalUrl);
    proxyReq.destroy(new Error("Upstream timeout"));
  });

  proxyReq.on("error", (err) => {
    console.error("[lunar-proxy] Platform error:", req.originalUrl, err.message);
    if (!res.headersSent) {
      res.status(platformReady ? 502 : 503).json({
        error: platformReady
          ? "Lunar platform service unavailable."
          : "Lunar platform is starting up, please retry in a few seconds.",
      });
    }
  });

  req.pipe(proxyReq, { end: true });
}

async function main() {
  const distRoot = path.resolve("dist");
  console.log(
    `[lunar] Booting PORT=${PORT} HOST=${process.env.HOST || "0.0.0.0"} PLATFORM_PORT=${PLATFORM_PORT} dist=${fs.existsSync(path.join(distRoot, "index.html"))} next=${fs.existsSync(path.resolve("platform/.next/BUILD_ID"))}`,
  );
  let platformChild = null;
  if (!EXTERNAL_PLATFORM) {
    platformChild = startPlatformServer();
    void monitorPlatformReadiness();
  }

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
    res.setHeader("Content-Security-Policy", isHttps ? `${BASE_CSP}; upgrade-insecure-requests` : BASE_CSP);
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

  // Instant healthcheck endpoint for Hostinger / load balancers
  app.get("/__health", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      ok: true,
      port: PORT,
      platformReady,
      platformSpawned,
      platformExitCode,
      platformRestarts,
      platformLastError,
      nextBinExists: fs.existsSync(path.resolve("platform/node_modules/next/dist/bin/next")),
      nextBuildIdExists: fs.existsSync(path.resolve("platform/.next/BUILD_ID")),
      distReady: fs.existsSync(path.join(distRoot, "index.html")),
      uptimeSec: Math.round((Date.now() - bootStartedAt) / 1000),
    });
  });

  // Legacy/standalone landing CMS fallback
  app.use("/api/lunar", cms);

  // Proxy full Try-On, Photobooth, Admin CMS, Katalog, Marketplace, and Next API routes
  app.use((req, res, next) => {
    if (isPlatformPath(req.originalUrl)) {
      return proxyToPlatform(req, res);
    }
    next();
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
          res.setHeader("Cache-Control", "public, max-age=604800, immutable");
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (/\.(webp|png|jpe?g|avif|woff2?)$/i.test(filePath)) {
          res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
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

  const HOST = process.env.HOST || "0.0.0.0";
  const server = app.listen(PORT, HOST, () => {
    console.log(`Lunar Eyewear unified server ready at http://localhost:${PORT}`);
    console.log(`  Landing:    http://localhost:${PORT}/`);
    console.log(`  Try-On AR:  http://localhost:${PORT}/try-on`);
    console.log(`  Photobooth: http://localhost:${PORT}/photobooth`);
    console.log(`  Admin CMS:  http://localhost:${PORT}/admin`);
  });

  const shutdown = () => {
    shuttingDown = true;
    server.close();
    if (platformChild && !platformChild.killed) {
      platformChild.kill();
    }
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main();

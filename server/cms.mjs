import express from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  renameSync,
} from "node:fs";
import path from "node:path";
const dir = path.resolve(".lunar-data");
mkdirSync(dir, { recursive: true });
const secretFile = path.join(dir, "admin-password.txt");
if (!existsSync(secretFile))
  writeFileSync(secretFile, randomBytes(24).toString("base64url"), {
    mode: 0o600,
  });
const password =
  process.env.LUNAR_ADMIN_PASSWORD || readFileSync(secretFile, "utf8").trim();
const defaults = JSON.parse(
  readFileSync("src/experience/defaults.json", "utf8"),
);
const file = path.join(dir, "content.json");
if (!existsSync(file)) writeFileSync(file, JSON.stringify(defaults));
const sessions = new Map(),
  attempts = new Map();
const app = express();
app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.headers.origin) {
    try {
      const originHost = new URL(req.headers.origin).host;
      if (originHost !== req.headers.host) {
        return res.status(403).json({ error: "Origin rejected" });
      }
    } catch {
      return res.status(403).json({ error: "Origin rejected" });
    }
  }
  next();
});
function valid(req) {
  const token = (req.headers.cookie || "")
    .split("; ")
    .find((c) => c.startsWith("lunar_session="))
    ?.slice(14);
  return token && (sessions.get(token) || 0) > Date.now();
}
app.get("/content", (_req, res) =>
  res.json(JSON.parse(readFileSync(file, "utf8"))),
);
app.get("/session", (req, res) =>
  res.status(valid(req) ? 200 : 401).json({ authenticated: !!valid(req) }),
);
app.post("/login", (req, res) => {
  const cfIp = String(req.headers["cf-connecting-ip"] || "").trim();
  const realIp = String(req.headers["x-real-ip"] || "").trim();
  const xff = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = cfIp || realIp || xff || req.socket.remoteAddress || "127.0.0.1";
  const now = Date.now();
  if (attempts.size > 2000) {
    for (const [k, v] of attempts) {
      if (now - v.time > 600000) attempts.delete(k);
    }
  }
  let attempt = attempts.get(ip);
  if (!attempt || now - attempt.time > 600000)
    attempt = { time: now, count: 0 };
  attempts.set(ip, attempt);
  if (++attempt.count > 10)
    return res.status(429).json({ error: "Coba lagi dalam 10 menit." });
  const given = Buffer.from(String(req.body.password || "")),
    expected = Buffer.from(password);
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return res.status(401).json({ error: "Kata sandi salah." });
  const token = randomBytes(32).toString("base64url");
  sessions.set(token, now + 8 * 3600000);
  const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const isHttps = req.secure || proto === "https";
  res.setHeader(
    "Set-Cookie",
    `lunar_session=${token}; HttpOnly; SameSite=Strict; Path=/api/lunar; Max-Age=28800${isHttps ? "; Secure" : ""}`,
  );
  res.json({ ok: true });
});
app.post("/logout", (req, res) => {
  const token = (req.headers.cookie || "")
    .split("; ")
    .find((c) => c.startsWith("lunar_session="))
    ?.slice(14);
  if (token) sessions.delete(token);
  res.setHeader(
    "Set-Cookie",
    "lunar_session=; HttpOnly; SameSite=Strict; Path=/api/lunar; Max-Age=0",
  );
  res.json({ ok: true });
});
app.put("/content", (req, res) => {
  if (!valid(req)) return res.status(401).json({ error: "Silakan masuk." });
  const c = req.body;
  if (
    typeof c.headline !== "string" ||
    !c.headline.trim() ||
    c.headline.length > 120 ||
    typeof c.slogan !== "string" ||
    c.slogan.length > 180 ||
    !Array.isArray(c.words) ||
    c.words.length < 1 ||
    c.words.length > 8 ||
    c.words.some((w) => typeof w !== "string" || !w.trim() || w.length > 40) ||
    typeof c.tryOn !== "boolean" ||
    typeof c.photobooth !== "boolean" ||
    !Array.isArray(c.frames)
  )
    return res.status(400).json({ error: "Konten tidak valid." });
  const frames = defaults.frames.map((f) => {
    const update = c.frames.find((g) => g.id === f.id);
    return {
      ...f,
      name:
        typeof update?.name === "string" ? update.name.slice(0, 80) : f.name,
      enabled: update?.enabled !== false,
    };
  });
  const data = {
    headline: c.headline,
    slogan: c.slogan,
    words: c.words,
    tryOn: c.tryOn,
    photobooth: c.photobooth,
    frames,
  };
  writeFileSync(file + ".tmp", JSON.stringify(data, null, 2));
  renameSync(file + ".tmp", file);
  res.json(data);
});
export default app;

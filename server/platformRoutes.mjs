export const PLATFORM_PREFIXES = [
  "/_next",
  "/try-on",
  "/photobooth",
  "/admin",
  "/start",
  "/quiz",
  "/katalog",
  "/katalog-feed",
  "/softlens",
  "/marketplace",
  "/blog",
  "/cabang",
  "/promo",
  "/testimoni",
  "/home-service",
  "/sponsor",
  "/download",
  "/remote-camera",
  "/kebijakan-privasi",
  "/syarat-ketentuan",
  "/glasses",
  "/models",
  "/wasm",
  "/audio",
  "/frame photobooth",
  "/frame%20photobooth",
  "/Frame Valutton",
  "/Frame%20Valutton",
  "/Katalog Berjalan",
  "/Katalog%20Berjalan",
  "/Katalog Soflens",
  "/Katalog%20Soflens",
  "/robots.txt",
  "/sitemap.xml",
];

export function isPlatformPath(rawUrl = "") {
  const pathname = rawUrl.split("?")[0] || "/";
  if (
    pathname.startsWith("/glasses/glb/") ||
    pathname.startsWith("/glasses/forge3dassets/")
  ) {
    return false;
  }
  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/lunar")) {
    return true;
  }
  return PLATFORM_PREFIXES.some(
    (prefix) =>
      pathname === prefix ||
      pathname.startsWith(prefix + "/") ||
      pathname.startsWith(prefix + "?"),
  );
}

/**
 * Extracts best-effort client IP behind Cloudflare / Hostinger reverse proxy.
 * Prefers cf-connecting-ip when routed through Cloudflare.
 */
export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp && /^[0-9a-fA-F:.]{3,45}$/.test(cfIp)) return cfIp;

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && /^[0-9a-fA-F:.]{3,45}$/.test(realIp)) return realIp;

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first && /^[0-9a-fA-F:.]{3,45}$/.test(first)) return first;
  }

  return "127.0.0.1";
}

export const CONSENT_KEY = "isy_cookie_consent_v1";
export const CONSENT_EVENT = "isy:consent";

export function readConsent() {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

export function privatePage(path: string) {
  return /^\/(?:admin|login|download|remote-camera|marketplace\/(?:checkout|pembayaran|lacak))(?:\/|$)/i.test(path);
}

export function canTrack() {
  return typeof window !== "undefined" && readConsent() === "accepted"
    && !location.hostname.startsWith("admin.") && !privatePage(location.pathname);
}

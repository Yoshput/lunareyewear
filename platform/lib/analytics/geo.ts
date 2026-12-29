/**
 * lib/analytics/geo.ts
 *
 * Privacy-safe city-level geolocation & monthly aggregated storage (GPS + IP).
 * - NEVER stores raw IP addresses or exact GPS coordinates / house addresses.
 * - Filters out known bots, crawlers, and datacenter/hosting IPs.
 * - Keeps EXACT city/kecamatan names (e.g. Sokaraja stays "Sokaraja", not merged into Purwokerto).
 * - Separates GPS-verified locations ("gps") from automatic IP estimates ("ip") so
 *   management can see exact ground-truth cities vs regional ISP estimates.
 * - Monthly aggregated JSON store via lib/db/atomic (Cloudflare R2 + local fallback).
 */

import { readData, mutateData } from "@/lib/db/atomic";
import { toWibDateStr } from "@/lib/db/antrianRepository";

export type GeoVerificationSource = "gps" | "ip";

export interface ResolvedGeoLocation {
  city: string;
  region: string;
  country: string;
  countryCode: string;
  source?: GeoVerificationSource;
  isBotOrDatacenter?: boolean;
  geoSource:
    | "gps-bdc"
    | "gps-nominatim"
    | "cf-header"
    | "vercel-header"
    | "ip-api"
    | "ipwho"
    | "local"
    | "unknown";
}

export interface GeoAggregateRecord {
  date: string; // YYYY-MM-DD (WIB)
  city: string;
  region: string;
  country: string;
  entryPath: string;
  sessions: number;
  source?: GeoVerificationSource; // "gps" (user allowed location) or "ip" (auto ISP estimate)
}

export interface CityLocationMetric {
  city: string;
  region: string;
  country: string;
  sessions: number;
  gpsSessions: number;
  ipSessions: number;
  pct: number;
  isExistingBranch: boolean;
  topEntryPage: string;
}

export interface LocationsReport {
  totalSessions: number; // Indonesia-only combined sessions (GPS + IP)
  gpsTotalSessions: number; // GPS-verified sessions (100% accurate point)
  ipTotalSessions: number; // Automatic IP-estimated sessions
  foreignExcludedSessions: number; // Non-Indonesia sessions excluded from ranking
  uniqueCities: number;
  gpsUniqueCities: number;
  topCity: CityLocationMetric | null;
  topCandidateCity: CityLocationMetric | null;
  topGpsCity: CityLocationMetric | null;
  topGpsCandidateCity: CityLocationMetric | null;
  existingBranchSessions: number;
  outsideBranchSessions: number;
  cities: CityLocationMetric[];
  gpsCities: CityLocationMetric[];
  ipCities: CityLocationMetric[];
  dailyTrend: Array<{ date: string; total: number; gps: number; outsideBranch: number }>;
  existingBranches: string[];
}

export const EXISTING_BRANCH_CITIES = [
  "Tegal",
  "Slawi",
];

// Only standardize spelling/aliases - DO NOT collapse sub-cities like Sokaraja into Purwokerto!
const EXACT_CITY_SPELLING: Array<[RegExp, string]> = [
  [/^jogja$|^yogya$/i, "Yogyakarta"],
  [/^solo$/i, "Surakarta"],
  [/^jakarta\s*(pusat|selatan|barat|timur|utara)$/i, "Jakarta $1"],
  [/^south jakarta$/i, "Jakarta Selatan"],
  [/^north jakarta$/i, "Jakarta Utara"],
  [/^west jakarta$/i, "Jakarta Barat"],
  [/^east jakarta$/i, "Jakarta Timur"],
  [/^central jakarta$/i, "Jakarta Pusat"],
  [/^sokaraja$/i, "Sokaraja"],
  [/^baturraden$|^baturaden$/i, "Baturraden"],
  [/^ajibarang$/i, "Ajibarang"],
  [/^banyumas$/i, "Banyumas"],
  [/^purwokerto$/i, "Purwokerto"],
  [/^purbalingga$/i, "Purbalingga"],
  [/^wonosobo$/i, "Wonosobo"],
  [/^cilacap$/i, "Cilacap"],
  [/^kroya$/i, "Kroya"],
  [/^maos$/i, "Maos"],
];

const PROVINCE_MAP: Array<[RegExp, string]> = [
  [/central java|jawa tengah/i, "Jawa Tengah"],
  [/west java|jawa barat/i, "Jawa Barat"],
  [/east java|jawa timur/i, "Jawa Timur"],
  [/yogyakarta/i, "DI Yogyakarta"],
  [/jakarta/i, "DKI Jakarta"],
  [/banten/i, "Banten"],
  [/bali/i, "Bali"],
  [/north sumatra|sumatera utara/i, "Sumatera Utara"],
  [/west sumatra|sumatera barat/i, "Sumatera Barat"],
  [/south sumatra|sumatera selatan/i, "Sumatera Selatan"],
  [/lampung/i, "Lampung"],
  [/riau islands|kepulauan riau/i, "Kepulauan Riau"],
  [/^riau$/i, "Riau"],
  [/east kalimantan|kalimantan timur/i, "Kalimantan Timur"],
  [/west kalimantan|kalimantan barat/i, "Kalimantan Barat"],
  [/south kalimantan|kalimantan selatan/i, "Kalimantan Selatan"],
  [/south sulawesi|sulawesi selatan/i, "Sulawesi Selatan"],
  [/north sulawesi|sulawesi utara/i, "Sulawesi Utara"],
  [/west nusa tenggara|nusa tenggara barat/i, "NTB"],
  [/east nusa tenggara|nusa tenggara timur/i, "NTT"],
];

export function normalizeCityName(rawCity?: string | null): string {
  const cleaned = (rawCity || "")
    .replace(/\s+/g, " ")
    .replace(/\b(city|kota|kabupaten|kab\.?|regency|sub-?district|kecamatan|kec\.?)\b/gi, "")
    .trim();
  if (!cleaned) return "Tidak Diketahui";

  for (const [pattern, replacement] of EXACT_CITY_SPELLING) {
    if (pattern.test(cleaned)) {
      return cleaned.replace(pattern, replacement);
    }
  }
  return cleaned;
}

export function normalizeProvinceName(rawRegion?: string | null): string {
  const cleaned = (rawRegion || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "-";
  for (const [pattern, label] of PROVINCE_MAP) {
    if (pattern.test(cleaned)) return label;
  }
  if (/^java$/i.test(cleaned)) return "Pulau Jawa";
  return cleaned;
}

export function isExistingBranchCity(city: string): boolean {
  const lower = city.trim().toLowerCase();
  // Exact match only so neighboring towns like Sokaraja / Baturraden / Ajibarang stay separate!
  return EXISTING_BRANCH_CITIES.some((b) => lower === b.toLowerCase());
}

export function isIndonesiaCountry(country?: string | null, countryCode?: string | null): boolean {
  const code = (countryCode || "").trim().toUpperCase();
  if (code === "ID") return true;
  if (code && code !== "ID") return false;
  const c = (country || "").trim().toLowerCase();
  return c === "indonesia" || c === "id";
}

// Common bot / crawler / preview user agents to exclude from real visitor stats
const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|pinterest|bingpreview|lighthouse|headlesschrome|phantomjs|puppeteer|playwright|selenium|curl|wget|python-requests|go-http-client|uptime|pingdom|statuscake|monitor|checkly|ahrefs|semrush|mj12bot|dotbot|bytespider|petalbot|yandex|baidu|duckduckbot|applebot|googlebot|meta-externalagent/i;

export function isBotUserAgent(userAgent?: string | null): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERN.test(userAgent);
}

// Fast in-memory IP -> city cache (never persisted to disk/R2)
const IP_GEO_CACHE = new Map<string, { geo: ResolvedGeoLocation; expiresAt: number }>();
const IP_GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const IP_GEO_CACHE_MAX = 2000;

function getCache(ip: string): ResolvedGeoLocation | null {
  const entry = IP_GEO_CACHE.get(ip);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    IP_GEO_CACHE.delete(ip);
    return null;
  }
  return entry.geo;
}

function setCache(ip: string, geo: ResolvedGeoLocation) {
  if (IP_GEO_CACHE.size >= IP_GEO_CACHE_MAX) {
    const firstKey = IP_GEO_CACHE.keys().next().value;
    if (firstKey) IP_GEO_CACHE.delete(firstKey);
  }
  IP_GEO_CACHE.set(ip, { geo, expiresAt: Date.now() + IP_GEO_CACHE_TTL_MS });
}

export function isPrivateOrLocalIp(ip: string): boolean {
  if (!ip) return true;
  const v = ip.trim().toLowerCase();
  if (v === "::1" || v === "localhost" || v.startsWith("127.")) return true;
  if (v.startsWith("10.") || v.startsWith("192.168.")) return true;
  if (v.startsWith("172.")) {
    const second = parseInt(v.split(".")[1] || "", 10);
    if (second >= 16 && second <= 31) return true;
  }
  if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80:")) return true;
  return false;
}

export function extractClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.split(",")[0].trim();

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "";
}

function decodeHeader(val: string | null): string {
  if (!val) return "";
  try {
    return decodeURIComponent(val).trim();
  } catch {
    return val.trim();
  }
}

/**
 * Reverse-geocode exact GPS coordinates (from user-consented browser Geolocation)
 * to exact Kecamatan / Kota & Provinsi. Exact coordinates are NEVER persisted.
 */
export async function reverseGeocodeCoords(
  lat: number,
  lng: number
): Promise<ResolvedGeoLocation | null> {
  // 1. Primary: BigDataCloud free reverse geocode (fast, accurate Indonesian Kecamatan/Kota)
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        lat.toFixed(5)
      )}&longitude=${encodeURIComponent(lng.toFixed(5))}&localityLanguage=id`,
      { signal: AbortSignal.timeout(3500), cache: "no-store" }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        countryCode?: string;
        countryName?: string;
        principalSubdivision?: string;
        city?: string;
        locality?: string;
      };
      const rawCity =
        (json.locality && json.locality.trim()) ||
        (json.city && json.city.trim()) ||
        "";
      if (rawCity) {
        return {
          city: normalizeCityName(rawCity),
          region: normalizeProvinceName(json.principalSubdivision),
          country: (json.countryName || "").trim() || "Indonesia",
          countryCode: (json.countryCode || "").trim().toUpperCase() || "ID",
          source: "gps",
          geoSource: "gps-bdc",
        };
      }
    }
  } catch {
    // Fall through to Nominatim
  }

  // 2. Fallback: OpenStreetMap Nominatim reverse geocode
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat.toFixed(5)
      )}&lon=${encodeURIComponent(lng.toFixed(5))}&accept-language=id`,
      {
        headers: { "User-Agent": "OptikLunar Eyewear-Analytics/1.0 (http://localhost:5174)" },
        signal: AbortSignal.timeout(3500),
        cache: "no-store",
      }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        address?: {
          suburb?: string;
          town?: string;
          city_district?: string;
          municipality?: string;
          city?: string;
          county?: string;
          state?: string;
          country?: string;
          country_code?: string;
        };
      };
      const addr = json.address;
      const rawCity =
        addr?.city_district ||
        addr?.town ||
        addr?.municipality ||
        addr?.suburb ||
        addr?.city ||
        addr?.county ||
        "";
      if (rawCity) {
        return {
          city: normalizeCityName(rawCity),
          region: normalizeProvinceName(addr?.state),
          country: (addr?.country || "").trim() || "Indonesia",
          countryCode: (addr?.country_code || "").trim().toUpperCase() || "ID",
          source: "gps",
          geoSource: "gps-nominatim",
        };
      }
    }
  } catch {
    // Ignore
  }

  return null;
}

/**
 * Resolve exact city/region/country from request headers & cached IP geolocation lookup.
 * Uses ip-api.com first (Indonesian district/city & hosting flag), fallback ipwho.is.
 */
export async function resolveGeoFromHeaders(headers: Headers): Promise<ResolvedGeoLocation> {
  // 1. Cloudflare geo headers
  const cfCity = decodeHeader(headers.get("cf-ipcity"));
  const cfRegion = decodeHeader(headers.get("cf-region"));
  const cfCountry = decodeHeader(headers.get("cf-ipcountry")).toUpperCase();
  if (cfCity) {
    return {
      city: normalizeCityName(cfCity),
      region: normalizeProvinceName(cfRegion),
      country: cfCountry === "ID" || !cfCountry ? "Indonesia" : cfCountry,
      countryCode: cfCountry || "ID",
      source: "ip",
      geoSource: "cf-header",
    };
  }

  // 2. Vercel geo headers
  const vCity = decodeHeader(headers.get("x-vercel-ip-city"));
  const vRegion = decodeHeader(headers.get("x-vercel-ip-country-region"));
  const vCountry = decodeHeader(headers.get("x-vercel-ip-country")).toUpperCase();
  if (vCity) {
    return {
      city: normalizeCityName(vCity),
      region: normalizeProvinceName(vRegion),
      country: vCountry === "ID" || !vCountry ? "Indonesia" : vCountry,
      countryCode: vCountry || "ID",
      source: "ip",
      geoSource: "vercel-header",
    };
  }

  // 3. Server-side IP geolocation lookup with memory cache
  const clientIp = extractClientIp(headers);
  if (isPrivateOrLocalIp(clientIp)) {
    return {
      city: "Lokal / Development",
      region: "Local",
      country: "Indonesia",
      countryCode: "ID",
      source: "ip",
      geoSource: "local",
    };
  }

  const cached = getCache(clientIp);
  if (cached) return cached;

  // 3a. Primary: ip-api.com
  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(clientIp)}?fields=status,country,countryCode,regionName,city,district,hosting,proxy`,
      { signal: AbortSignal.timeout(2000), cache: "no-store" }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        status?: string;
        country?: string;
        countryCode?: string;
        regionName?: string;
        city?: string;
        district?: string;
        hosting?: boolean;
      };
      if (json.status === "success" && (json.district || json.city)) {
        const rawPlace =
          json.countryCode === "ID" && json.district && json.district.trim().length > 1
            ? json.district
            : json.city;
        const resolved: ResolvedGeoLocation = {
          city: normalizeCityName(rawPlace),
          region: normalizeProvinceName(json.regionName),
          country: (json.country || "").trim() || "Indonesia",
          countryCode: (json.countryCode || "").trim().toUpperCase() || "ID",
          source: "ip",
          isBotOrDatacenter: Boolean(json.hosting),
          geoSource: "ip-api",
        };
        setCache(clientIp, resolved);
        return resolved;
      }
    }
  } catch {
    // Fall through to ipwho.is
  }

  // 3b. Fallback: ipwho.is
  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(clientIp)}?fields=success,country,country_code,region,city`,
      { signal: AbortSignal.timeout(2000), cache: "no-store" }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        city?: string;
        region?: string;
        country?: string;
        country_code?: string;
      };
      if (json.success && json.city) {
        const resolved: ResolvedGeoLocation = {
          city: normalizeCityName(json.city),
          region: normalizeProvinceName(json.region),
          country: (json.country || "").trim() || "Indonesia",
          countryCode: (json.country_code || "").trim().toUpperCase() || "ID",
          source: "ip",
          geoSource: "ipwho",
        };
        setCache(clientIp, resolved);
        return resolved;
      }
    }
  } catch {
    // Silent fallback
  }

  const fallback: ResolvedGeoLocation = {
    city: "Tidak Diketahui",
    region: "-",
    country: cfCountry || "Indonesia",
    countryCode: cfCountry || "",
    source: "ip",
    geoSource: "unknown",
  };
  setCache(clientIp, fallback);
  return fallback;
}

const geoMonthKey = (dateStr: string) => `analytics_geo_${dateStr.slice(0, 7)}`;

/**
 * Increment anonymous monthly city counter by 1 session.
 */
export async function recordGeoVisit(
  geo: ResolvedGeoLocation,
  entryPath: string,
  occurredAtIso: string = new Date().toISOString()
): Promise<boolean> {
  if (geo.isBotOrDatacenter) return false;
  if (geo.geoSource !== "local" && !isIndonesiaCountry(geo.country, geo.countryCode)) {
    return false;
  }
  if (geo.city === "Tidak Diketahui") return false;

  const date = toWibDateStr(occurredAtIso);
  const key = geoMonthKey(date);
  const safePath = (entryPath || "/").split(/[?#]/)[0].slice(0, 80) || "/";
  const src: GeoVerificationSource = geo.source === "gps" ? "gps" : "ip";

  await mutateData<GeoAggregateRecord[], void>(
    key,
    async () => [],
    (records) => {
      const existing = records.find(
        (r) =>
          r.date === date &&
          r.city === geo.city &&
          r.region === geo.region &&
          r.entryPath === safePath &&
          (r.source || "ip") === src
      );
      if (existing) {
        existing.sessions += 1;
      } else {
        records.push({
          date,
          city: geo.city,
          region: geo.region,
          country: "Indonesia",
          entryPath: safePath,
          sessions: 1,
          source: src,
        });
      }
    }
  );
  return true;
}

function buildCityList(
  map: Map<
    string,
    {
      city: string;
      region: string;
      country: string;
      sessions: number;
      gpsSessions: number;
      ipSessions: number;
      entryCounts: Map<string, number>;
    }
  >,
  totalForPct: number
): CityLocationMetric[] {
  return [...map.values()]
    .map((c) => {
      let topEntryPage = "/";
      let topEntryCount = -1;
      for (const [ep, cnt] of c.entryCounts.entries()) {
        if (cnt > topEntryCount) {
          topEntryCount = cnt;
          topEntryPage = ep;
        }
      }
      return {
        city: c.city,
        region: c.region,
        country: c.country,
        sessions: c.sessions,
        gpsSessions: c.gpsSessions,
        ipSessions: c.ipSessions,
        pct: totalForPct > 0 ? Math.round((c.sessions / totalForPct) * 1000) / 10 : 0,
        isExistingBranch: isExistingBranchCity(c.city),
        topEntryPage,
      };
    })
    .sort((a, b) => b.sessions - a.sessions);
}

/**
 * Aggregate strictly INDONESIAN city-level visitor report for a given WIB date range,
 * cleanly separating GPS-verified visits from automatic IP estimates.
 */
export async function getLocationsReport(
  startDate: string,
  endDate: string
): Promise<LocationsReport> {
  const keys: string[] = [];
  const cursor = new Date(`${startDate.slice(0, 7)}-01T00:00:00Z`);
  while (cursor.toISOString().slice(0, 10) <= endDate) {
    keys.push(geoMonthKey(cursor.toISOString()));
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  const lists = await Promise.all(keys.map((k) => readData<GeoAggregateRecord[]>(k, [])));

  type Bucket = {
    city: string;
    region: string;
    country: string;
    sessions: number;
    gpsSessions: number;
    ipSessions: number;
    entryCounts: Map<string, number>;
  };

  const allMap = new Map<string, Bucket>();
  const gpsMap = new Map<string, Bucket>();
  const ipMap = new Map<string, Bucket>();
  const dailyMap = new Map<string, { total: number; gps: number; outsideBranch: number }>();

  let totalSessions = 0;
  let gpsTotalSessions = 0;
  let ipTotalSessions = 0;
  let foreignExcludedSessions = 0;
  let existingBranchSessions = 0;
  let outsideBranchSessions = 0;

  const addToMap = (
    target: Map<string, Bucket>,
    city: string,
    region: string,
    ep: string,
    count: number,
    src: GeoVerificationSource
  ) => {
    const key = `${city.toLowerCase()}__${region.toLowerCase()}`;
    let entry = target.get(key);
    if (!entry) {
      entry = {
        city,
        region,
        country: "Indonesia",
        sessions: 0,
        gpsSessions: 0,
        ipSessions: 0,
        entryCounts: new Map(),
      };
      target.set(key, entry);
    }
    entry.sessions += count;
    if (src === "gps") entry.gpsSessions += count;
    else entry.ipSessions += count;
    entry.entryCounts.set(ep, (entry.entryCounts.get(ep) || 0) + count);
  };

  for (const list of lists) {
    for (const r of list) {
      if (!r || !r.date || r.date < startDate || r.date > endDate) continue;
      const count = Number(r.sessions) || 0;
      if (count <= 0) continue;

      if (!isIndonesiaCountry(r.country)) {
        foreignExcludedSessions += count;
        continue;
      }

      const city = normalizeCityName(r.city);
      const region = normalizeProvinceName(r.region);
      if (city === "Tidak Diketahui" || city === "Lokal / Development") {
        continue;
      }

      const src: GeoVerificationSource = r.source === "gps" ? "gps" : "ip";
      const ep = r.entryPath || "/";
      const isBranch = isExistingBranchCity(city);

      totalSessions += count;
      if (src === "gps") {
        gpsTotalSessions += count;
        if (isBranch) existingBranchSessions += count;
        else outsideBranchSessions += count;
      } else {
        ipTotalSessions += count;
      }

      addToMap(allMap, city, region, ep, count, src);
      if (src === "gps") addToMap(gpsMap, city, region, ep, count, src);
      else addToMap(ipMap, city, region, ep, count, src);

      const d = dailyMap.get(r.date) || { total: 0, gps: 0, outsideBranch: 0 };
      d.total += count;
      if (src === "gps") d.gps += count;
      if (!isBranch) d.outsideBranch += count;
      dailyMap.set(r.date, d);
    }
  }

  const cities = buildCityList(allMap, totalSessions);
  const gpsCities = buildCityList(gpsMap, gpsTotalSessions);
  const ipCities = buildCityList(ipMap, ipTotalSessions);

  const dailyTrend = [...dailyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, val]) => ({
      date,
      total: val.total,
      gps: val.gps,
      outsideBranch: val.outsideBranch,
    }));

  return {
    totalSessions,
    gpsTotalSessions,
    ipTotalSessions,
    foreignExcludedSessions,
    uniqueCities: cities.length,
    gpsUniqueCities: gpsCities.length,
    topCity: cities[0] || null,
    topCandidateCity: cities.find((c) => !c.isExistingBranch) || null,
    topGpsCity: gpsCities[0] || null,
    topGpsCandidateCity: gpsCities.find((c) => !c.isExistingBranch) || null,
    existingBranchSessions,
    outsideBranchSessions,
    cities,
    gpsCities,
    ipCities,
    dailyTrend,
    existingBranches: EXISTING_BRANCH_CITIES,
  };
}

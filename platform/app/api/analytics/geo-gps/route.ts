/**
 * app/api/analytics/geo-gps/route.ts
 *
 * User-consented GPS reverse-geocoding & nearest-branch finder.
 * - Called ONLY when a visitor explicitly clicks "Cek Cabang Terdekat" and grants browser GPS permission.
 * - Converts lat/lng -> exact Kecamatan / Kota & Provinsi (e.g. "Sokaraja, Jawa Tengah").
 * - NEVER stores exact coordinates or house addresses - only anonymous city-level aggregate counts with source="gps".
 * - Returns the nearest Lunar Eyewear branch + distance in km + Google Maps directions link.
 */

import { NextRequest, NextResponse } from "next/server";
import { BRANCHES, mapsDirectionsUrl } from "@/lib/branches";
import { reverseGeocodeCoords, recordGeoVisit } from "@/lib/analytics/geo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      lat?: unknown;
      lng?: unknown;
      pagePath?: unknown;
    } | null;

    const lat = Number(body?.lat);
    const lng = Number(body?.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return NextResponse.json({ ok: false, error: "Koordinat GPS tidak valid." }, { status: 400 });
    }

    const entryPath =
      typeof body?.pagePath === "string" && body.pagePath.startsWith("/")
        ? body.pagePath.split(/[?#]/)[0]
        : "/";

    // 1. Find nearest Lunar Eyewear branch
    const rankedBranches = BRANCHES.map((b) => ({
      branch: b,
      distanceKm: Math.round(haversineKm(lat, lng, b.lat, b.lng) * 10) / 10,
    })).sort((a, b) => a.distanceKm - b.distanceKm);

    const nearest = rankedBranches[0];

    // 2. Reverse-geocode to exact Kecamatan / Kota & Provinsi (discard coordinates afterward)
    const geo = await reverseGeocodeCoords(lat, lng);
    let recorded = false;
    if (geo) {
      recorded = await recordGeoVisit(geo, entryPath);
    }

    return NextResponse.json({
      ok: true,
      recorded,
      location: geo
        ? {
            city: geo.city,
            region: geo.region,
            country: geo.country,
          }
        : null,
      nearestBranch: nearest
        ? {
            id: nearest.branch.id,
            name: nearest.branch.name,
            city: nearest.branch.city,
            address: nearest.branch.address,
            hours: nearest.branch.hours,
            distanceKm: nearest.distanceKm,
            directionsUrl: mapsDirectionsUrl(nearest.branch),
          }
        : null,
    });
  } catch (err) {
    console.error("GPS geo error:", err);
    return NextResponse.json({ ok: false, error: "Gagal memproses lokasi GPS." }, { status: 500 });
  }
}

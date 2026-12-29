import { NextResponse } from "next/server";
import { GOOGLE_REVIEWS_URL, TESTIMONIALS, type Testimonial } from "@/lib/testimonials";

export const runtime = "nodejs";

type CachedReviews = {
  source: "google_places_api" | "google_verified_snapshot";
  rating: number;
  reviews: Testimonial[];
  googleUrl: string;
  fetchedAt: number;
};

let cache: CachedReviews | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

async function fetchLiveGooglePlacesReviews(): Promise<CachedReviews | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  if (!apiKey || !placeId) return null;

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=id`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
        },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    const apiReviews = Array.isArray(data?.reviews) ? data.reviews : [];
    const mapped: Testimonial[] = apiReviews
      .filter((r: { text?: { text?: string } }) => Boolean(r?.text?.text))
      .map((r: {
        authorAttribution?: { displayName?: string };
        rating?: number;
        relativePublishTimeDescription?: string;
        text?: { text?: string };
      }, idx: number) => ({
        id: `google-live-${idx + 1}`,
        name: r.authorAttribution?.displayName || "Pengunjung Google",
        rating: Number(r.rating) || 5,
        date: r.relativePublishTimeDescription || "Baru-baru ini",
        text: r.text?.text || "",
        branch: "Tegal",
        source: "google",
      }));

    if (mapped.length === 0) return null;
    return {
      source: "google_places_api",
      rating: Number(data.rating) || 5.0,
      reviews: mapped,
      googleUrl: data.googleMapsUri || GOOGLE_REVIEWS_URL,
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

export async function GET() {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return NextResponse.json(
      { ok: true, ...cache },
      { headers: { "Cache-Control": "public, max-age=300" } },
    );
  }

  const live = await fetchLiveGooglePlacesReviews();
  cache = live || {
    source: "google_verified_snapshot",
    rating: 5.0,
    reviews: TESTIMONIALS,
    googleUrl: GOOGLE_REVIEWS_URL,
    fetchedAt: Date.now(),
  };

  return NextResponse.json(
    { ok: true, ...cache },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}

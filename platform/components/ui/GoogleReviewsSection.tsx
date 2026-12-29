"use client";

import { useEffect, useState } from "react";
import { GOOGLE_REVIEWS_URL, TESTIMONIALS, type Testimonial } from "@/lib/testimonials";

export default function GoogleReviewsSection() {
  const [reviews, setReviews] = useState<Testimonial[]>(TESTIMONIALS);
  const [googleUrl, setGoogleUrl] = useState(GOOGLE_REVIEWS_URL);

  useEffect(() => {
    fetch("/api/google-reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.ok && Array.isArray(json.reviews) && json.reviews.length > 0) {
          setReviews(json.reviews);
          if (typeof json.googleUrl === "string") setGoogleUrl(json.googleUrl);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section
      id="testimoni"
      className="relative w-full bg-[#f7f9fc] px-4 sm:px-6 md:px-12 lg:px-20 py-16 sm:py-22 border-t border-[#dce4ee]"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="text-center space-y-3.5 max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center gap-2 text-xs font-bold tracking-[0.14em] text-[#1769ff] uppercase">
            <span>Google Business Reviews</span>
          </div>

          <h2 className="font-inter text-3xl sm:text-4xl font-bold text-[#0b1b35] tracking-tight">
            Ulasan Pelanggan Asli
          </h2>

          <p className="text-xs sm:text-sm text-[#687587] leading-relaxed">
            Testimoni otentik pengunjung Lunar Eyewear Tegal dari ulasan Google Maps.
          </p>

          <div className="pt-1">
            <a
              href={googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-full border border-[#dce4ee] bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0b1b35] shadow-xs hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
            >
              <strong className="text-base font-bold text-[#0b1b35]">5.0</strong>
              <span className="text-[#ff873d] tracking-tight">★★★★★</span>
              <span className="h-4 w-px bg-[#dce4ee]" />
              <span>Lihat di Google Maps ↗</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.slice(0, 6).map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col justify-between rounded-2xl border border-[#dce4ee] bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[#ff873d] text-sm tracking-tight">
                    {"★".repeat(Math.max(1, Math.min(5, rev.rating)))}
                  </span>
                  <span className="text-[11px] text-[#687587]">{rev.date}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#0b1b35]/85 leading-relaxed">
                  &ldquo;{rev.text}&rdquo;
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#eef2f7] flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#0b1b35]">{rev.name}</p>
                  <p className="text-[11px] text-[#687587]">{rev.meta || "Lunar Eyewear Tegal"}</p>
                </div>
                <span className="rounded-full border border-[#dce4ee] bg-[#f7f9fc] px-2.5 py-0.5 text-[10px] font-semibold text-[#0b1b35]">
                  Google Review
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

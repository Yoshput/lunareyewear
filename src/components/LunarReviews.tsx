import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";

interface GoogleReview {
  id: string;
  name: string;
  rating: number;
  date: string;
  text: string;
  meta?: string;
}

const GOOGLE_REVIEWS_URL =
  "https://www.google.com/search?q=lunar+eyewear+tegal+ulasan&cid=16283398015468883079";

const VERIFIED_LUNAR_REVIEWS: GoogleReview[] = [
  {
    id: "lunar-tgl-1",
    name: "Shaniya Maulidy",
    rating: 5,
    date: "3 bulan lalu",
    meta: "Local Guide · Tegal",
    text: "Recomended optik seKota Tegal yg worth the price, worth it to buy! Tempatnya kece, pilihan model frame kacamata & lensa yg up to date, sedia softlens & multipurpose water juga, ber-AC, ruangan khusus cek rabun/cyl mata gratis, payment bisa QR, gratis parkir.",
  },
  {
    id: "lunar-tgl-2",
    name: "Dian setia asih",
    rating: 5,
    date: "3 bulan lalu",
    meta: "Google Review · Tegal",
    text: "Tempatnya bagus banget, aesthetic! Pelayanannya juga bagus, ramah-ramah kakaknya. Pilihan frame kacamatanya juga lengkap. Best lah pokoknya.",
  },
  {
    id: "lunar-tgl-3",
    name: "talitha",
    rating: 5,
    date: "sebulan lalu",
    meta: "Google Review · Tegal",
    text: "Pelayanannya ramah banget, pilihan framenya juga banyak poll. Karena waktu itu datangnya udah sore dan rumah lumayan jauh, akhirnya kacamatanya dikirim pakai ekspedisi. Packingnya aman dan barang sampai dengan baik.",
  },
  {
    id: "lunar-tgl-4",
    name: "Galeri Arina 06",
    rating: 5,
    date: "5 bulan lalu",
    meta: "Google Review · Tegal",
    text: "Tempatnya nyaman, bersih dan framenya banyak banget pilihannya. Modis-modis banget, ngga nyesel beli frame di sini, pelayanannya juga oke.",
  },
  {
    id: "lunar-tgl-5",
    name: "Aniq Fitriyah",
    rating: 5,
    date: "5 bulan lalu",
    meta: "Google Review · Tegal",
    text: "Pelayanannya bagus, ramah orangnya, tempatnya bersih rapi, harganya juga murah-murah, pilihan framenya lumayan banyak dengan warna yang manis-manis, dan bisa langsung jadi.",
  },
  {
    id: "lunar-tgl-6",
    name: "Tasya Azzahra",
    rating: 5,
    date: "sebulan lalu",
    meta: "Google Review · Tegal",
    text: "Pelayanannya ramah, bebas milih-milih frame sesuka hati, tempatnya bersih nyaman banget, kualitas lensanya bagus.",
  },
  {
    id: "lunar-tgl-7",
    name: "Elli Nur Meilani",
    rating: 5,
    date: "4 bulan lalu",
    meta: "Google Review · Tegal",
    text: "Rekomen banget! Kacamatanya lucu, modelnya cakep, dipakai juga nyaman. Pas banget lagi di muka, auto nambah pede. Worth it banget sih.",
  },
];

export default function LunarReviews() {
  const { language } = useLanguage();
  const [reviews, setReviews] = useState<GoogleReview[]>(VERIFIED_LUNAR_REVIEWS);
  const [rating, setRating] = useState(5.0);
  const [googleUrl, setGoogleUrl] = useState(GOOGLE_REVIEWS_URL);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/google-reviews", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.ok && Array.isArray(json.reviews) && json.reviews.length > 0) {
          setReviews(json.reviews);
          if (typeof json.rating === "number") setRating(json.rating);
          if (typeof json.googleUrl === "string") setGoogleUrl(json.googleUrl);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <section id="reviews" className="lunar-reviews section">
      <div className="lunar-reviews-head">
        <span className="google-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
          </svg>
          GOOGLE BUSINESS REVIEWS
        </span>
        <h2>
          {language === "id"
            ? "Ulasan Pelanggan Asli"
            : "Real Customer Reviews"}
        </h2>
        <p>
          {language === "id"
            ? "Testimoni otentik pengunjung Lunar Eyewear Tegal dari ulasan terverifikasi Google Maps."
            : "Authentic visitor reviews for Lunar Eyewear Tegal from Google Maps."}
        </p>

        <a
          className="rating-pill"
          href={googleUrl}
          target="_blank"
          rel="noreferrer"
        >
          <strong>{rating.toFixed(1)}</strong>
          <span className="stars" aria-label="Rating 5 dari 5">
            ★★★★★
          </span>
          <span className="rating-divider" />
          <span>
            {language === "id"
              ? "Lihat ulasan Google Lunar Tegal"
              : "View Lunar Tegal Google Reviews"}
          </span>
          <ArrowUpRight size={15} />
        </a>
      </div>

      <div className="reviews-grid">
        {reviews.slice(0, 6).map((rev) => (
          <article className="review-card" key={rev.id}>
            <div className="review-top">
              <span className="stars" aria-label={`${rev.rating} bintang`}>
                {"★".repeat(Math.max(1, Math.min(5, rev.rating)))}
              </span>
              <span className="review-date">{rev.date}</span>
            </div>
            <p className="review-quote">&ldquo;{rev.text}&rdquo;</p>
            <div className="review-author">
              <div>
                <strong>{rev.name}</strong>
                <span>{rev.meta || "Lunar Eyewear Tegal"}</span>
              </div>
              <span className="review-source-tag">Google Review</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

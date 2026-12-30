import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { Modal } from "./Dialogs";

interface CustomerMoment {
  id: string;
  src: string;
  altId: string;
  altEn: string;
  labelId: string;
  labelEn: string;
}

const CUSTOMER_MOMENTS: CustomerMoment[] = [
  {
    id: "m1",
    src: "/images/testimonials/customer-01.webp",
    altId: "Pasangan pelanggan tersenyum membawa goodie bag biru Lunar Eyewear",
    altEn: "Happy couple holding a Lunar Eyewear bag at the store",
    labelId: "Momen Pelanggan",
    labelEn: "Customer Moment",
  },
  {
    id: "m2",
    src: "/images/testimonials/customer-02.webp",
    altId: "Pelanggan Lunar Eyewear dengan blazer hitam membawa tas belanja Lunar",
    altEn: "Lunar Eyewear customer holding a signature blue bag",
    labelId: "Pick Up Order",
    labelEn: "Order Pickup",
  },
  {
    id: "m3",
    src: "/images/testimonials/customer-03.webp",
    altId: "Pelanggan memakai kacamata baru dan produk perawatan dari Lunar Eyewear",
    altEn: "Customer wearing new eyeglasses with Lunar care kit",
    labelId: "Frame & Care",
    labelEn: "Frame & Care",
  },
  {
    id: "m4",
    src: "/images/testimonials/customer-04.webp",
    altId: "Pelanggan di ruang tunggu Lunar Eyewear memegang goodie bag biru",
    altEn: "Customer in the Lunar Eyewear lounge with blue bag",
    labelId: "Kunjungan Galeri",
    labelEn: "Gallery Visit",
  },
  {
    id: "m5",
    src: "/images/testimonials/customer-05.webp",
    altId: "Pelanggan berkacamata tersenyum membawa tas Lunar Eyewear",
    altEn: "Smiling customer wearing new glasses from Lunar Eyewear",
    labelId: "Ready to Wear",
    labelEn: "Ready to Wear",
  },
];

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
  const [momentIdx, setMomentIdx] = useState<number | null>(null);
  const activeMoment = momentIdx !== null ? CUSTOMER_MOMENTS[momentIdx] : null;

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

      <div
        className="customer-moments-strip"
        aria-label={
          language === "id" ? "Foto testimoni pelanggan Lunar" : "Customer photo moments"
        }
      >
        {CUSTOMER_MOMENTS.map((m, i) => (
          <button
            key={m.id}
            type="button"
            className="customer-moment-card"
            onClick={() => setMomentIdx(i)}
            aria-label={
              language === "id"
                ? `Perbesar foto ${m.labelId}`
                : `Enlarge ${m.labelEn}`
            }
          >
            <img
              src={m.src}
              alt={language === "id" ? m.altId : m.altEn}
              width="600"
              height="800"
              loading="lazy"
              decoding="async"
            />
            <span className="customer-moment-zoom" aria-hidden="true">
              <Maximize2 size={13} />
            </span>
          </button>
        ))}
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

      {activeMoment && momentIdx !== null && (
        <Modal
          title={language === "id" ? activeMoment.labelId : activeMoment.labelEn}
          onClose={() => setMomentIdx(null)}
        >
          <img
            className="store-lightbox-image"
            src={activeMoment.src}
            alt={language === "id" ? activeMoment.altId : activeMoment.altEn}
          />
          <div className="gallery-navigation">
            <button
              type="button"
              className="icon-button"
              aria-label={language === "id" ? "Foto sebelumnya" : "Previous photo"}
              onClick={() =>
                setMomentIdx(
                  (momentIdx + CUSTOMER_MOMENTS.length - 1) % CUSTOMER_MOMENTS.length,
                )
              }
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {momentIdx + 1} / {CUSTOMER_MOMENTS.length}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label={language === "id" ? "Foto berikutnya" : "Next photo"}
              onClick={() =>
                setMomentIdx((momentIdx + 1) % CUSTOMER_MOMENTS.length)
              }
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

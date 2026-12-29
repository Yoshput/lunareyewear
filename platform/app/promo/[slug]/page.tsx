import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { getPromoBySlug, getPublicPromos } from "@/lib/db/repository";
import { getStaticPromoBySlug } from "@/lib/promoStatic";
import {
  formatPromoPeriod,
  getCategoryLabel,
  formatBrandText,
  getPromoRetailStatus,
  getPromoRetailStatusLabel,
} from "@/lib/promo";
import {
  BRANCHES,
  branchWhatsappUrl,
  mapsDirectionsUrl,
} from "@/lib/branches";
import PromoMicrositeHeader from "@/components/promo/PromoMicrositeHeader";
import PromoMicrositeFooter from "@/components/promo/PromoMicrositeFooter";
import PromoGalleryCollage from "@/components/promo/PromoGalleryCollage";
import PromoCard from "@/components/promo/PromoCard";
import PromoDetailActionButtons from "@/components/promo/PromoDetailActionButtons";

export const revalidate = 300;

interface PromoDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PromoDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const promo = (await getPromoBySlug(slug)) || getStaticPromoBySlug(slug);

  if (!promo && (slug.includes("novemblur") || slug.includes("november"))) {
    return {
      title: "Promo NOvemBLUR (Telah Berakhir) | Lunar Eyewear",
      description:
        "Periode Promo NOvemBLUR di Lunar Eyewear telah berakhir pada 20 November 2026.",
    };
  }

  if (!promo) {
    return {
      title: "Promo Tidak Ditemukan | Lunar Eyewear",
    };
  }

  const title = `${promo.seoTitle || promo.title} | Promo Lunar Eyewear`;
  const description =
    promo.seoDescription ||
    promo.excerpt ||
    "Informasi promo resmi Lunar Eyewear Tegal.";
  const canonicalUrl = `https://lunareyewear.com/promo/${promo.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Lunar Eyewear",
      locale: "id_ID",
      type: "article",
      images: promo.heroImageUrl
        ? [
            {
              url: promo.heroImageUrl,
              alt: promo.heroImageAlt || promo.title,
            },
          ]
        : [],
    },
  };
}

export default async function PromoDetailPage({
  params,
}: PromoDetailPageProps) {
  const { slug } = await params;
  let promo = (await getPromoBySlug(slug)) || (getStaticPromoBySlug(slug) as unknown as Awaited<ReturnType<typeof getPromoBySlug>>);

  if (!promo && (slug.includes("novemblur") || slug.includes("november"))) {
    promo = {
      id: "promo-novemblur-isy-2026",
      slug: "promo-novemblur-isy",
      title: "Promo NOvemBLUR - Bebas Blur Setiap Hari",
      subtitle:
        "Diskon 15% Bawa Kacamata Lama | 10% Tanpa Kacamata Lama + Tambahan 5% Khusus Member",
      excerpt: "Promo mingguan NOvemBLUR telah berakhir pada 20 November 2026.",
      description:
        "Promo NOvemBLUR berlaku khusus pada periode 16 - 20 November 2026 dan saat ini telah berakhir.",
      category: "weekly",
      status: "published",
      startAt: "2026-11-16T00:00:00+07:00",
      endAt: "2026-11-20T23:59:59+07:00",
      heroImageUrl: "/PROMO/novemblur-isy-display.webp",
      heroImageAlt: "Promo NOvemBLUR Lunar Eyewear",
      galleryImages: [],
      detailLayout: "image-left",
      collageLayout: "grid-2",
      termsAndConditions:
        "Periode promo telah berakhir pada 20 November 2026.",
      showOnHomepage: false,
      showInPopup: false,
      popupPriority: 0,
      sortOrder: 99,
      createdAt: "2026-11-16T00:00:00+07:00",
      updatedAt: "2026-11-20T23:59:59+07:00",
      createdBy: "Owner Lunar Eyewear",
    };
  }

  if (!promo) {
    notFound();
  }

  const retailStatus = getPromoRetailStatus(promo);
  const statusLabel = getPromoRetailStatusLabel(retailStatus);
  const isExpired = retailStatus === "expired";

  const allActive = await getPublicPromos({ limit: 4 });
  const relatedPromos = allActive
    .filter((p) => p.id !== promo.id)
    .slice(0, 3);

  const period = formatPromoPeriod(promo.startAt, promo.endAt);
  const categoryLabel = getCategoryLabel(promo.category);

  const isUndian = promo.slug.includes("undian");

  const statusStyles =
    retailStatus === "active"
      ? "text-white border-[#1769ff] bg-[#1769ff]"
      : retailStatus === "ending-soon"
      ? "text-white border-[#1769ff] bg-[#1769ff]"
      : "text-[#687587] border-[#dce4ee] bg-[#f7f9fc]";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SpecialAnnouncement",
    name: promo.title,
    text: promo.excerpt || promo.description,
    datePosted: promo.createdAt,
    expires: promo.endAt || undefined,
    url: `https://lunareyewear.com/promo/${promo.slug}`,
    category: promo.category,
    image: promo.heroImageUrl || undefined,
    publisher: {
      "@type": "Organization",
      name: "Lunar Eyewear",
      url: "https://lunareyewear.com",
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9fc] font-pjs text-[#0b1b35] selection:bg-[#1769ff] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PromoMicrositeHeader showBackToAll={true} />

      {/* Expired Promo Banner */}
      {isExpired && (
        <div className="bg-white border-b border-[#dce4ee] py-3 px-4 text-center text-xs sm:text-sm font-medium text-[#0b1b35] flex flex-wrap items-center justify-center gap-3">
          <span>
            Periode promo ini telah berakhir ({period}). Lihat penawaran aktif
            lainnya.
          </span>
          <Link
            href="/promo#daftar-promo"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1769ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1052d4] transition-colors"
          >
            <span>Lihat Promo Aktif</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 sm:space-y-16">
        {/* ═══ SECTION 1: HERO CAMPAIGN SHOWCASE ═══ */}
        <section
          id="tentang"
          className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center"
        >
          {/* Poster Visual (Original Ratio, Uncropped) */}
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[420px]">
              {promo.heroImageUrl ? (
                promo.heroImageUrl.toLowerCase().endsWith(".mp4") ? (
                  <video
                    src={promo.heroImageUrl}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-auto rounded-xl shadow-md block bg-black"
                  />
                ) : (
                  <Image
                    src={promo.heroImageUrl}
                    alt={promo.heroImageAlt || promo.title}
                    width={1200}
                    height={1500}
                    priority
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 420px"
                    className={`w-full h-auto object-contain rounded-xl shadow-md block ${
                      isExpired ? "grayscale-[30%] opacity-90" : ""
                    }`}
                  />
                )
              ) : (
                <div className="flex flex-col items-center justify-center rounded-md border border-[#E3DED2] bg-white text-[#747B75] py-20">
                  <span className="text-xs">Lunar Eyewear</span>
                </div>
              )}
            </div>
          </div>

          {/* Editorial Narrative & Action */}
          <div className="md:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${statusStyles}`}
              >
                {statusLabel}
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#687587]">
                {categoryLabel}
              </span>
            </div>

            <div className="space-y-2.5">
              <h1
                className="font-inter text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1769ff] tracking-tight leading-[1.15]"
              >
                {formatBrandText(promo.title)}
              </h1>
              {promo.subtitle && (
                <p className="font-pjs text-base sm:text-lg font-medium text-[#0b1b35]">
                  {formatBrandText(promo.subtitle)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#687587]">
              <Calendar className="h-4 w-4 text-[#1769ff] shrink-0" />
              <span>
                Periode: <strong className="text-[#0b1b35]">{period}</strong>
              </span>
            </div>

            <div className="font-pjs text-sm sm:text-base text-[#687587] leading-relaxed whitespace-pre-line">
              {promo.description || promo.excerpt}
            </div>

            {!isExpired && (
              <PromoDetailActionButtons
                promoTitle={promo.title}
                ctaLabel={promo.ctaLabel}
                ctaUrl={promo.ctaUrl}
              />
            )}
          </div>
        </section>

        {/* ═══ SECTION 2: MEKANISME ═══ */}
        <section
          id="mekanisme"
          className="space-y-6 pt-10 border-t border-[#dce4ee]"
        >
          <div className="space-y-1.5">
            <p className="font-pjs text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1769ff]">
              Mekanisme Promo
            </p>
            <h2
              className="font-inter text-2xl sm:text-3xl font-bold text-[#1769ff]"
            >
              Cara Mengikuti Promo
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl border border-[#dce4ee] bg-white p-6 space-y-2.5">
              <span
                className="font-inter text-2xl font-bold text-[#1769ff]"
              >
                01
              </span>
              <h3 className="font-inter text-sm sm:text-base font-semibold text-[#0b1b35]">
                Kunjungi Toko Resmi
              </h3>
              <p className="font-pjs text-xs sm:text-sm text-[#687587] leading-relaxed">
                Datang langsung ke toko resmi Lunar Eyewear Tegal di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kota Tegal.
              </p>
            </div>

            <div className="rounded-xl border border-[#dce4ee] bg-white p-6 space-y-2.5">
              <span
                className="font-inter text-2xl font-bold text-[#1769ff]"
              >
                02
              </span>
              <h3 className="font-inter text-sm sm:text-base font-semibold text-[#0b1b35]">
                Periksa Mata &amp; Pilih Kacamata
              </h3>
              <p className="font-pjs text-xs sm:text-sm text-[#687587] leading-relaxed">
                Lakukan pemeriksaan mata komputerisasi gratis dan pilih frame
                atau lensa yang sesuai kebutuhan Anda.
              </p>
            </div>

            <div className="rounded-xl border border-[#dce4ee] bg-white p-6 space-y-2.5">
              <span
                className="font-inter text-2xl font-bold text-[#1769ff]"
              >
                03
              </span>
              <h3 className="font-inter text-sm sm:text-base font-semibold text-[#0b1b35]">
                {isUndian ? "Dapatkan Kupon Undian" : "Klaim Promo di Kasir"}
              </h3>
              <p className="font-pjs text-xs sm:text-sm text-[#687587] leading-relaxed">
                {isUndian
                  ? "Setiap transaksi pembelian kacamata lengkap berhak mendapatkan kupon undian untuk diundi di akhir periode."
                  : "Penawaran promo langsung diterapkan saat penyelesaian transaksi di kasir cabang."}
              </p>
            </div>
          </div>
        </section>

        {/* ═══ SECTION 3: VISUAL GALLERY ═══ */}
        {promo.galleryImages && promo.galleryImages.length > 0 && (
          <section className="pt-10 border-t border-[#dce4ee]">
            <PromoGalleryCollage
              images={promo.galleryImages}
              layout={promo.collageLayout}
              title={promo.title}
            />
          </section>
        )}

        {/* ═══ SECTION 4: SYARAT & KETENTUAN ═══ */}
        {promo.termsAndConditions && (
          <section
            id="syarat"
            className="rounded-xl border border-[#dce4ee] bg-white p-6 sm:p-8 space-y-3"
          >
            <div className="flex items-center gap-2 text-base font-semibold text-[#1769ff]">
              <CheckCircle2 className="h-4 w-4 text-[#1769ff] shrink-0" />
              <h2 className="font-inter font-bold">Syarat dan Ketentuan Promo</h2>
            </div>
            <div className="font-pjs text-xs sm:text-sm text-[#687587] leading-relaxed whitespace-pre-line pl-6">
              {promo.termsAndConditions}
            </div>
          </section>
        )}

        {/* ═══ SECTION 5: LOKASI 4 CABANG RESMI ═══ */}
        <section
          id="cabang"
          className="space-y-6 pt-10 border-t border-[#dce4ee]"
        >
          <div className="space-y-1.5">
            <p className="font-pjs text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1769ff]">
              Toko Resmi Tegal
            </p>
            <h2
              className="font-inter text-2xl sm:text-3xl font-bold text-[#1769ff]"
            >
              Kunjungi Lunar Eyewear Terdekat
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BRANCHES.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-xl border border-[#dce4ee] bg-white p-5 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-[#0b1b35] font-inter font-semibold text-sm">
                    <MapPin className="h-4 w-4 text-[#1769ff] shrink-0" />
                    <span>Lunar Eyewear {b.city}</span>
                  </div>
                  <p className="font-pjs text-xs text-[#687587] leading-relaxed">
                    {b.address}
                  </p>
                  <div className="space-y-1 font-pjs text-xs text-[#0b1b35]">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-[#687587] shrink-0" />
                      <span>{b.phone}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#687587] shrink-0 mt-0.5" />
                      <span className="text-[#687587]">{b.hours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#dce4ee] flex items-center justify-between gap-2">
                  <a
                    href={mapsDirectionsUrl(b)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769ff] hover:underline"
                  >
                    <span>Petunjuk Lokasi</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <a
                    href={branchWhatsappUrl(
                      b,
                      `Halo Lunar Eyewear cabang ${b.city}, saya ingin tanya tentang ${promo.title}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#687587] hover:text-[#1769ff]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>Chat</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══ SECTION 6: PROMO LAINNYA ═══ */}
        {relatedPromos.length > 0 && (
          <section className="pt-10 border-t border-[#dce4ee] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2
                  className="font-inter text-2xl sm:text-3xl font-bold text-[#1769ff]"
                >
                  Promo Lainnya yang Sedang Berlangsung
                </h2>
                <p className="font-pjs text-xs sm:text-sm text-[#687587] mt-1">
                  Penawaran menarik lainnya di Lunar Eyewear Tegal.
                </p>
              </div>

              <Link
                href="/promo#daftar-promo"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769ff] hover:underline"
              >
                <span>Semua Promo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPromos.map((rel) => (
                <PromoCard key={rel.id} promo={rel} />
              ))}
            </div>
          </section>
        )}
      </main>

      <PromoMicrositeFooter />
    </div>
  );
}

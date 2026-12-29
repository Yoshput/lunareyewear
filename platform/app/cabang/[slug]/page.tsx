import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/ui/SiteFooter";
import {
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Navigation,
  Eye,
  Glasses,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Building2,
  ExternalLink,
} from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import {
  BRANCHES,
  mapsEmbedUrl,
  mapsDirectionsUrl,
  branchWhatsappUrl,
  branchGoogleReviewsUrl,
} from "@/lib/branches";

interface BranchPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// ── 1. Static Export Support ────────────────────────────────────────────────
export const dynamic = "force-static";

export function generateStaticParams() {
  return BRANCHES.map((branch) => ({
    slug: branch.id,
  }));
}

// ── 2. Dynamic SEO Metadata per Branch ──────────────────────────────────────
export async function generateMetadata({
  params,
}: BranchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const branch = BRANCHES.find((b) => b.id === slug);

  if (!branch) {
    return {
      title: "Cabang Tidak Ditemukan | Lunar Eyewear",
    };
  }

  const title = `Lunar Eyewear ${branch.city} - Kacamata Minus, Cek Mata Gratis dan Ganti Lensa`;
  const description = `Gerai kacamata resmi Lunar Eyewear di ${branch.city}: ${branch.address}. Layanan periksa mata komputerisasi gratis, ratusan frame kacamata minus dan silinder, softlens resmi Kemenkes RI, dan pengerjaan lensa faset express CNC. Jam buka: ${branch.hours}. Telp/WA: ${branch.phone}.`;
  const canonicalUrl = `https://lunareyewear.com/cabang/${branch.id}`;
  const ogImage = branch.images[0] || "/hero-bg.jpg";

  return {
    title,
    description,
    keywords: [
      `optik ${branch.city.toLowerCase()}`,
      `toko kacamata ${branch.city.toLowerCase()}`,
      `kacamata minus ${branch.city.toLowerCase()}`,
      `periksa mata gratis ${branch.city.toLowerCase()}`,
      `ganti lensa kacamata ${branch.city.toLowerCase()}`,
      `softlens ${branch.city.toLowerCase()}`,
      `lunar eyewear ${branch.city.toLowerCase()}`,
      `optik terdekat ${branch.city.toLowerCase()}`,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `Lunar Eyewear ${branch.city} - Gerai Kacamata dan Periksa Mata Gratis`,
      description,
      url: canonicalUrl,
      siteName: "Lunar Eyewear",
      locale: "id_ID",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 800,
          alt: `Toko Lunar Eyewear Cabang ${branch.city}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Lunar Eyewear ${branch.city} - Periksa Mata dan Kacamata Trendi`,
      description,
      images: [ogImage],
    },
  };
}

// ── 3. Branch Content Descriptions Tailored to Local Area ────────────────────
const BRANCH_DESCRIPTIONS: Record<
  string,
  {
    heroTagline: string;
    overview: string[];
    highlights: string[];
    surroundings: string;
  }
> = {
  tegal: {
    heroTagline: "Optik Aesthtetic & Termurah di Tegal",
    overview: [
      "Lunar Eyewear Tegal hadir di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal sebagai destinasi kacamata modern dengan kurasi frame estetik dan harga bersahabat.",
      "Kunjungi ruang butik kami untuk mencoba berbagai siluet frame secara langsung, berdiskusi dengan tim kami mengenai kebutuhan lensa harian, atau mencoba Virtual Try-On sebelum datang ke toko.",
    ],
    highlights: [
      "Konsultasi Pemilihan Frame & Proporsi Wajah",
      "Pilihan Frame Optik & Sunglasses Modern",
      "Tersedia Virtual AR Try-On & Lunar Photobooth",
      "Koleksi Softlens & Aksesori Perawatan",
      "Lokasi Strategis di Ruko Langon Square, Slerok, Kota Tegal",
    ],
    surroundings:
      "Berlokasi di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125. Silakan konfirmasi jam operasional terbaru melalui WhatsApp CS (+62 852-5868-7315) sebelum berkunjung.",
  },
};

// ── 4. Main Branch Page Component ───────────────────────────────────────────
export default async function BranchDetailPage({ params }: BranchPageProps) {
  const { slug } = await params;
  const branch = BRANCHES.find((b) => b.id === slug);

  if (!branch) {
    notFound();
  }

  const content = BRANCH_DESCRIPTIONS[branch.id] || {
    heroTagline: `Cabang Resmi Lunar Eyewear di Kota ${branch.city}`,
    overview: [
      `Lunar Eyewear ${branch.city} melayani kebutuhan kacamata, periksa mata gratis, dan softlens berkualitas tinggi.`,
    ],
    highlights: [
      "Periksa Mata Komputerisasi Gratis",
      "Frame Kacamata Berkualitas dan Bergaransi",
      "Pilihan Lensa Lengkap dan Faset Presisi",
    ],
    surroundings: branch.address,
  };

  const otherBranches = BRANCHES.filter((b) => b.id !== branch.id);

  // ── Schema.org LocalBusiness / Optician JSON-LD (Verified only) ─────────────
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Optician"],
    "@id": `https://lunareyewear.com/cabang/${branch.id}#store`,
    name: `Lunar Eyewear ${branch.city}`,
    legalName: "Lunar Eyewear",
    description: `Optik modern di ${branch.city}, Jawa Tengah. Layanan periksa mata gratis dengan Autorefractor digital, ratusan koleksi frame kacamata, softlens resmi Kemenkes RI, dan teknologi AR Try-On virtual.`,
    url: `https://lunareyewear.com/cabang/${branch.id}`,
    image: branch.images.map((img) =>
      img.startsWith("http") ? img : `https://lunareyewear.com${img}`
    ),
    telephone: branch.phone,
    priceRange: "$$",
    currenciesAccepted: "IDR",
    paymentAccepted: "Cash, Transfer Bank, QRIS",
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.address.split(",")[0].trim(),
      addressLocality: branch.city,
      addressRegion: "Jawa Tengah",
      addressCountry: "ID",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: branch.lat,
      longitude: branch.lng,
    },
    hasMap: branch.googleMapsUrl,
    sameAs: [
      branch.instagram,
      "https://www.instagram.com/lunareyewear.co/",
    ],
    parentOrganization: {
      "@type": "Organization",
      "@id": "https://lunareyewear.com/#organization",
      name: "Lunar Eyewear",
      url: "https://lunareyewear.com",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: "https://lunareyewear.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Cabang Resmi",
        item: "https://lunareyewear.com/cabang",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `Lunar Eyewear ${branch.city}`,
        item: `https://lunareyewear.com/cabang/${branch.id}`,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#183C30]">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Navbar />

      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="pt-24 pb-4 px-4 sm:px-6 md:px-12 lg:px-20 border-b border-[#E3E7DF] bg-white"
      >
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4 text-xs text-[#626C65]">
          <Link
            href="/cabang"
            className="group inline-flex items-center gap-1.5 rounded-lg border border-[#E3E7DF] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#0b1b35] hover:border-[#0b1b35] hover:bg-white transition-colors"
          >
            <span>← Kembali ke Daftar Cabang</span>
          </Link>

          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-[#0b1b35] transition-colors">
                Beranda
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3 h-3 text-[#626C65]/50" />
            </li>
            <li>
              <Link href="/cabang" className="hover:text-[#0b1b35] transition-colors">
                Cabang
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3 h-3 text-[#626C65]/50" />
            </li>
            <li className="font-bold text-[#183C30]" aria-current="page">
              {branch.city}
            </li>
          </ol>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-20 py-10 md:py-14 border-b border-[#E3E7DF] bg-white">
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Heading & CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-md bg-[#0b1b35]/10 px-3 py-1 text-[11px] font-semibold text-[#0b1b35]">
              <Building2 className="w-3.5 h-3.5" />
              <span>Gerai Resmi Jawa Tengah</span>
            </div>

            <h1 className="font-sans text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0b1b35] tracking-tight leading-[1.15]">
              Lunar Eyewear {branch.city}
            </h1>

            <p className="text-sm md:text-base font-medium text-[#626C65] leading-relaxed max-w-xl">
              {content.heroTagline}
            </p>

            {/* Quick Badges */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF8F3] border border-[#E3E7DF] text-xs font-semibold text-[#183C30]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0b1b35] shrink-0" />
                Cek Mata Gratis
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF8F3] border border-[#E3E7DF] text-xs font-semibold text-[#183C30]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0b1b35] shrink-0" />
                Faset CNC Express
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF8F3] border border-[#E3E7DF] text-xs font-semibold text-[#183C30]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0b1b35] shrink-0" />
                Garansi Resep
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <a
                href={branchWhatsappUrl(branch)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b35] hover:bg-[#0C3527] text-white px-5 py-3 text-xs sm:text-sm font-bold shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat WhatsApp {branch.city}</span>
              </a>

              <a
                href={mapsDirectionsUrl(branch)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FAF8F3] hover:bg-white border border-[#E3E7DF] text-[#183C30] px-5 py-3 text-xs sm:text-sm font-semibold transition-colors"
              >
                <Navigation className="w-4 h-4 text-[#0b1b35]" />
                <span>Petunjuk Arah (Google Maps)</span>
              </a>
            </div>
          </div>

          {/* Right Column: Key Info Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E3E7DF] bg-[#FAF8F3] p-6 space-y-4 shadow-2xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0b1b35]">
                Informasi Gerai
              </h2>

              {/* Address Item */}
              <div className="flex items-start gap-3 pb-3 border-b border-[#E3E7DF]">
                <div className="p-2 rounded-lg bg-white text-[#0b1b35] shrink-0 border border-[#E3E7DF] mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 text-left">
                  <p className="text-[11px] font-bold text-[#626C65] uppercase">
                    Alamat Lengkap
                  </p>
                  <p className="text-xs text-[#183C30] leading-relaxed">
                    {branch.address}
                  </p>
                </div>
              </div>

              {/* Opening Hours Item */}
              <div className="flex items-start gap-3 pb-3 border-b border-[#E3E7DF]">
                <div className="p-2 rounded-lg bg-white text-[#0b1b35] shrink-0 border border-[#E3E7DF] mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 text-left">
                  <p className="text-[11px] font-bold text-[#626C65] uppercase">
                    Jam Operasional
                  </p>
                  {branch.hoursDetail ? (
                    <div className="text-xs text-[#183C30] space-y-0.5">
                      <p>{branch.hoursDetail.weekdays}</p>
                      <p>{branch.hoursDetail.weekend}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#183C30]">{branch.hours}</p>
                  )}
                </div>
              </div>

              {/* Telephone & WA Item */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-white text-[#0b1b35] shrink-0 border border-[#E3E7DF] mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 text-left">
                  <p className="text-[11px] font-bold text-[#626C65] uppercase">
                    Kontak dan Media Sosial
                  </p>
                  <p className="text-xs font-bold text-[#183C30]">{branch.phone}</p>
                  <p className="text-xs text-[#626C65]">
                    Instagram:{" "}
                    <a
                      href={branch.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0b1b35] font-semibold hover:underline"
                    >
                      {branch.handle}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STORE PHOTO GALLERY */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-20 py-10 sm:py-14 border-b border-[#E3E7DF] bg-[#FAF8F3]">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0b1b35]">
                Dokumentasi Cabang
              </span>
              <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#183C30] mt-1">
                Suasana Toko Lunar Eyewear {branch.city}
              </h2>
            </div>
            <p className="text-xs text-[#626C65]">Foto dokumentasi fisik gerai {branch.city}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {branch.images.map((imgSrc, idx) => (
              <div
                key={idx}
                className="group relative h-60 sm:h-64 w-full rounded-xl overflow-hidden border border-[#E3E7DF] bg-white shadow-2xs"
              >
                <Image
                  src={imgSrc}
                  alt={`Suasana Toko Lunar Eyewear ${branch.city} - Foto ${idx + 1}`}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-104"
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                  priority={idx === 0}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <span className="text-xs font-semibold text-white">
                    {branch.name} • Foto {idx + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GOOGLE MAPS EMBED & ROUTE SECTION */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-20 py-12 sm:py-16 bg-white border-b border-[#E3E7DF]">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0b1b35]">
              Peta Lokasi
            </span>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#183C30]">
              Lokasi dan Navigasi di {branch.city}
            </h2>
            <p className="text-xs sm:text-sm text-[#626C65] leading-relaxed">
              {content.surroundings}
            </p>
          </div>

          <div className="relative w-full h-[340px] sm:h-[400px] md:h-[450px] rounded-2xl overflow-hidden border border-[#E3E7DF] bg-[#FAF8F3]">
            <iframe
              title={`Peta Lokasi Lunar Eyewear ${branch.city}`}
              src={mapsEmbedUrl(branch)}
              width="100%"
              height="100%"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="border-0 w-full h-full"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={mapsDirectionsUrl(branch)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b35] hover:bg-[#0C3527] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>Buka Petunjuk Arah di Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>

            <a
              href={branchGoogleReviewsUrl(branch)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3E7DF] bg-[#FAF8F3] hover:bg-white text-[#183C30] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Ulasan Google Maps Cabang {branch.city} ↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* DETAILED CONTENT SECTION */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-20 py-12 sm:py-16 bg-[#FAF8F3] border-b border-[#E3E7DF]">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="space-y-4">
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#183C30]">
              Layanan Lunar Eyewear {branch.city}
            </h2>
            {content.overview.map((para, idx) => (
              <p key={idx} className="text-xs sm:text-sm text-[#626C65] leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          {/* Highlights Box */}
          <div className="rounded-2xl border border-[#E3E7DF] bg-white p-6 sm:p-8 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#0b1b35]">
              Keunggulan Cabang {branch.city}:
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#183C30]">
              {content.highlights.map((hl, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0b1b35] shrink-0 mt-0.5" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Feature Showcase Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl border border-[#E3E7DF] bg-white p-5 space-y-2">
              <Eye className="w-5 h-5 text-[#0b1b35]" />
              <h4 className="text-xs font-bold text-[#183C30] uppercase">
                Periksa Mata Gratis
              </h4>
              <p className="text-xs text-[#626C65] leading-relaxed">
                Refraksi komputerisasi digital akurat untuk mengukur minus, plus, dan silinder.
              </p>
            </div>

            <div className="rounded-xl border border-[#E3E7DF] bg-white p-5 space-y-2">
              <Glasses className="w-5 h-5 text-[#0b1b35]" />
              <h4 className="text-xs font-bold text-[#183C30] uppercase">
                Koleksi Frame Lengkap
              </h4>
              <p className="text-xs text-[#626C65] leading-relaxed">
                Ragam pilihan bingkai kacamata terkini dengan material kokoh dan nyaman.
              </p>
            </div>

            <div className="rounded-xl border border-[#E3E7DF] bg-white p-5 space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#0b1b35]" />
              <h4 className="text-xs font-bold text-[#183C30] uppercase">
                Garansi dan Faset CNC
              </h4>
              <p className="text-xs text-[#626C65] leading-relaxed">
                Pemotongan lensa express dengan mesin tracing presisi serta garansi kenyamanan resep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AR TRY-ON & ONLINE CATALOG BANNER */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-20 py-12 bg-[#0b1b35] text-white">
        <div className="mx-auto max-w-3xl text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold tracking-wider uppercase text-white/90">
            <Glasses className="w-3.5 h-3.5" />
            Fitur Coba Kacamata Virtual
          </span>

          <h2 className="font-sans text-2xl sm:text-3xl font-extrabold leading-tight">
            Coba Kacamata Secara Virtual Sebelum Datang ke Toko
          </h2>

          <p className="text-xs sm:text-sm text-white/80 max-w-xl mx-auto leading-relaxed">
            Gunakan kamera ponsel atau laptop Anda untuk mencoba koleksi frame kacamata Lunar Eyewear secara langsung dengan Augmented Reality 3D.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/try-on"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0b1b35] hover:bg-[#f7f9fc] px-6 py-3 text-xs sm:text-sm font-bold transition-colors shadow-sm"
            >
              <span>Coba AR Try-On Sekarang →</span>
            </Link>

            <Link
              href="/katalog"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-3 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Lihat Katalog Frame</span>
            </Link>
          </div>
        </div>
      </section>

      {/* OTHER BRANCHES CROSS-LINKING */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-20 py-12 sm:py-16 bg-white border-b border-[#E3E7DF]">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="text-center space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0b1b35]">
              Jaringan Gerai
            </span>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#183C30]">
              Cabang Lunar Eyewear Lainnya
            </h2>
            <p className="text-xs text-[#626C65]">
              Temukan toko Lunar Eyewear terdekat di kota Anda
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-2">
            {otherBranches.map((ob) => (
              <Link
                key={ob.id}
                href={`/cabang/${ob.id}`}
                className="group rounded-xl border border-[#E3E7DF] bg-[#FAF8F3] p-5 shadow-2xs transition-all duration-200 hover:border-[#0b1b35]/40 hover:bg-white hover:shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-[#0b1b35]">
                      Cabang {ob.city}
                    </span>
                    <span className="text-xs text-[#0b1b35] group-hover:translate-x-0.5 transition-transform">
                      →
                    </span>
                  </div>
                  <h3 className="font-sans text-base sm:text-lg font-bold text-[#183C30]">
                    {ob.name}
                  </h3>
                  <p className="text-xs text-[#626C65] line-clamp-2 leading-relaxed">
                    {ob.address}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EAE5D9] flex items-center justify-between text-[11px] text-[#626C65] mt-4">
                  <span>{ob.hours}</span>
                  <span className="font-semibold text-[#0b1b35]">
                    Lihat Cabang
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

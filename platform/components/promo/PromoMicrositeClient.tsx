"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { PromoItem } from "@/lib/db/types";
import { BRANCHES, branchWhatsappUrl, mapsDirectionsUrl } from "@/lib/branches";
import PromoCard from "@/components/promo/PromoCard";

interface PromoMicrositeClientProps {
  initialPromos: PromoItem[];
  featuredPromo: PromoItem | null;
}

export default function PromoMicrositeClient({
  initialPromos,
}: PromoMicrositeClientProps) {
  const store = BRANCHES[0];
  const publishedPromos = initialPromos.filter((p) => p.status === "published");
  const waHref = branchWhatsappUrl(
    store,
    "Halo Lunar Eyewear Tegal, saya ingin tanya promo dan koleksi kacamata terbaru.",
  );

  return (
    <div className="min-h-[72vh] bg-[#f7f9fc] text-[#0b1b35]">
      {/* Hero Header */}
      <section className="border-b border-[#dce4ee] bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center rounded-full bg-[#edf3ff] border border-[#cbd9f6] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1769ff]">
                Lunar Eyewear · Tegal
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0b1b35] leading-tight">
                Promo &amp; Update Koleksi
              </h1>
              <p className="text-sm sm:text-base text-[#687587] leading-relaxed max-w-xl">
                Penawaran resmi dan update koleksi terbaru Lunar Eyewear Tegal dipublikasikan langsung melalui Instagram{" "}
                <strong className="text-[#0b1b35]">@lunareyewear.co</strong> dan Admin CMS toko.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={store.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1769ff] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#1052d4] transition-colors"
                >
                  <span>Buka Instagram @lunareyewear.co</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Tanya CS Tegal</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[#dce4ee] bg-[#f7f9fc] p-4 shadow-xs">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                  <Image
                    src="/images/store/IMG_8804.webp"
                    alt="Interior toko Lunar Eyewear Tegal"
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <div>
                    <p className="text-xs font-bold text-[#0b1b35]">@lunareyewear.co</p>
                    <p className="text-[11px] text-[#687587]">Optik Modern &amp; Terjangkau · Indonesia &amp; Worldwide</p>
                  </div>
                  <a
                    href={store.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#1769ff] hover:underline"
                  >
                    Ikuti ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Promos (if published in Admin CMS) or Clean Instagram Showcase */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {publishedPromos.length > 0 ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0b1b35] tracking-tight">
                Promo Aktif Saat Ini
              </h2>
              <p className="text-sm text-[#687587] mt-1">
                Berlaku di Lunar Eyewear Tegal.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedPromos.map((promo) => (
                <PromoCard key={promo.id} promo={promo} />
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-[#dce4ee] bg-white p-8 sm:p-12 text-center space-y-5 shadow-xs">
            <span className="inline-block rounded-full bg-[#edf3ff] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1769ff]">
              Belum Ada Promo Website Aktif
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0b1b35] tracking-tight">
              Pantau Promo Terbaru Langsung di Instagram Lunar
            </h2>
            <p className="text-sm text-[#687587] max-w-xl mx-auto leading-relaxed">
              Saat ini belum ada campaign promo yang dipublikasikan di halaman ini. Follow{" "}
              <strong className="text-[#0b1b35]">@lunareyewear.co</strong> untuk melihat update promo harian, koleksi frame terbaru, dan penawaran spesial toko Tegal.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={store.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#0b1b35] px-6 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#1769ff] transition-colors"
              >
                <span>Lihat Feed @lunareyewear.co</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/try-on"
                className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
              >
                <span>Coba Virtual Try-On</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Store Info Bar */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-14">
        <div className="rounded-3xl border border-[#dce4ee] bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-[#0b1b35]">{store.name}</h3>
            <p className="text-xs sm:text-sm text-[#687587] flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#1769ff] shrink-0 mt-0.5" />
              <span>{store.address}</span>
            </p>
            <p className="text-xs sm:text-sm text-[#687587] flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#1769ff] shrink-0" />
              <span>+62 852-5868-7315 ({store.hours})</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={mapsDirectionsUrl(store)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-[#f7f9fc] px-5 py-2.5 text-xs font-bold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
            >
              <span>Rute Google Maps ↗</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1769ff] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1052d4] transition-colors"
            >
              <span>Chat WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

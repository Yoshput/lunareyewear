"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { BRANCHES, branchWhatsappUrl, mapsDirectionsUrl } from "@/lib/branches";

interface SiteFooterProps {
  onStartPhotobooth?: () => void;
}

const TAMAN_POCI_MAPS =
  "https://www.google.com/maps/search/?api=1&query=Taman+Poci+Kota+Tegal";
const TUGU_POCI_SLAWI_MAPS =
  "https://www.google.com/maps/search/?api=1&query=Tugu+Poci+Slawi+Tegal";
const LUNAR_MAPS =
  "https://www.google.com/maps?cid=16283398015468883079";

export default function SiteFooter(_props: SiteFooterProps) {
  const store = BRANCHES[0];
  const waHref = branchWhatsappUrl(
    store,
    "Halo Lunar Eyewear, saya ingin mengetahui koleksi frame dan layanan periksa mata di Tegal.",
  );
  const directionsHref = mapsDirectionsUrl(store);

  return (
    <footer className="w-full bg-[#f7f9fc] text-[#0b1b35] border-t border-[#dce4ee] overflow-x-clip">
      {/* Full-width maximized info grid */}
      <div className="w-full px-5 sm:px-8 lg:px-14 pt-12 sm:pt-14 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(0,1.05fr)] gap-8 lg:gap-10 items-start">
          {/* Column 1: Brand, Since Feb 2025, Slogan, Address & Quick CTA */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/"
                aria-label="Lunar Eyewear Beranda"
                className="inline-block group focus:outline-none"
              >
                <Image
                  src="/brand/lunar-logo.png"
                  alt="Lunar Eyewear"
                  width={150}
                  height={150}
                  className="h-11 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </a>
              <span className="inline-flex items-center rounded-full border border-[#cbd9f6] bg-[#edf3ff] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#1769ff]">
                Sejak Februari 2025
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-[#0b1b35]">
              Cara pandang lebih jernih.
              <br />
              <span className="text-[#1769ff]">Untuk Indonesia &amp; dunia.</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#687587] leading-relaxed max-w-lg">
              Optik modern &amp; terjangkau melayani seluruh Indonesia dan mancanegara · Toko: {store.address}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="/#booking"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1769ff] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1052d4] transition-colors"
              >
                <span>Jadwalkan cek mata</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={directionsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dce4ee] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-[#1769ff]" />
                <span>Petunjuk arah</span>
              </a>
            </div>
          </div>

          {/* Column 2: Jelajahi */}
          <div className="space-y-3 text-xs sm:text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687587]">
              Jelajahi
            </h3>
            <ul className="space-y-2.5 font-medium text-[#0b1b35]">
              <li>
                <Link href="/katalog" className="hover:text-[#1769ff] transition-colors">
                  Katalog Frame
                </Link>
              </li>
              <li>
                <Link href="/softlens" className="hover:text-[#1769ff] transition-colors">
                  Softlens
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="hover:text-[#1769ff] transition-colors">
                  Virtual Try-On
                </Link>
              </li>
              <li>
                <Link href="/photobooth" className="hover:text-[#1769ff] transition-colors">
                  Lunar Photobooth
                </Link>
              </li>
              <li>
                <Link href="/promo" className="hover:text-[#1769ff] transition-colors">
                  Promo Instagram
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Tentang Lunar */}
          <div className="space-y-3 text-xs sm:text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687587]">
              Tentang Lunar
            </h3>
            <ul className="space-y-2.5 font-medium text-[#0b1b35]">
              <li>
                <a href="/#reviews" className="hover:text-[#1769ff] transition-colors">
                  Ulasan Google
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-[#1769ff] transition-colors">
                  Pertanyaan Umum
                </a>
              </li>
              <li>
                <a href="/#visit" className="hover:text-[#1769ff] transition-colors">
                  Lokasi Tegal
                </a>
              </li>
              <li>
                <Link href="/home-service" className="hover:text-[#1769ff] transition-colors">
                  Home Service
                </Link>
              </li>
              <li>
                <Link href="/kebijakan-privasi" className="hover:text-[#1769ff] transition-colors">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/syarat-ketentuan" className="hover:text-[#1769ff] transition-colors">
                  Syarat &amp; Ketentuan
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Toko & Kontak */}
          <div className="space-y-3 text-xs sm:text-sm">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687587]">
              Toko &amp; Kontak
            </h3>
            <p className="text-xs text-[#687587] leading-relaxed">
              Cek mata gratis &amp; parkir gratis di Ruko Langon Square No.2, Slerok, Kota Tegal.
            </p>
            <a
              href="tel:+6285258687315"
              className="inline-block text-sm font-semibold text-[#0b1b35] hover:text-[#1769ff] transition-colors"
            >
              +62 852-5868-7315
            </a>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={store.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Lunar Eyewear"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dce4ee] bg-white text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Lunar Eyewear"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dce4ee] bg-white text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <span className="text-xs font-medium text-[#687587]">{store.handle}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-bleed edge-to-edge Tegal & Slawi landmark illustration */}
      <figure className="relative m-0 w-full">
        <Image
          src="/images/tegal-footer.webp"
          width={1600}
          height={640}
          loading="lazy"
          alt="Ilustrasi editorial 3D: Taman Poci Kota Tegal di kiri, Tugu Poci Slawi di kanan, dengan kacamata Lunar di latar depan."
          className="w-full h-auto block object-cover"
          style={{
            maskImage: "linear-gradient(to bottom, transparent 0%, #000 10%, #000 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 10%, #000 100%)",
          }}
        />
        <figcaption className="w-full px-5 sm:px-8 lg:px-14 py-2.5 flex items-center justify-between text-[11px] sm:text-xs font-medium text-[#526175] bg-[#f7f9fc]">
          <span>Taman Poci · Kota Tegal</span>
          <span>Tugu Poci · Slawi</span>
        </figcaption>
      </figure>

      {/* Full-width bottom bar */}
      <div className="w-full px-5 sm:px-8 lg:px-14 py-4 border-t border-[#dce4ee] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[11px] text-[#687587]">
        <span>
          © 2025-{new Date().getFullYear()} Lunar Eyewear · Sejak Februari 2025 · Indonesia &amp; Worldwide.
        </span>
        <details className="text-left sm:text-right">
          <summary className="cursor-pointer hover:text-[#1769ff] transition-colors">
            Tentang ilustrasi ini
          </summary>
          <div className="mt-2 space-y-1.5 text-[11px] max-w-lg">
            <p>
              Montase editorial dua landmark Tegal yang terpisah (Taman Poci Kota Tegal dan Tugu Poci Slawi), bukan panorama lokasi yang berdampingan.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 sm:justify-end">
              <a
                href={TAMAN_POCI_MAPS}
                target="_blank"
                rel="noreferrer"
                className="text-[#1769ff] hover:underline"
              >
                Taman Poci · Lihat di Google Maps ↗
              </a>
              <a
                href={TUGU_POCI_SLAWI_MAPS}
                target="_blank"
                rel="noreferrer"
                className="text-[#1769ff] hover:underline"
              >
                Tugu Poci Slawi · Lihat di Google Maps ↗
              </a>
              <a
                href={LUNAR_MAPS}
                target="_blank"
                rel="noreferrer"
                className="text-[#1769ff] hover:underline"
              >
                Lunar Eyewear Tegal · Google Maps ↗
              </a>
            </div>
          </div>
        </details>
      </div>
    </footer>
  );
}

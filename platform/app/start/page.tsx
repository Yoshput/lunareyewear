"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import Navbar from "@/components/ui/Navbar";

function TryOnIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Precision AR scan reticle corners */}
      <path
        d="M8 16V12C8 9.79086 9.79086 8 12 8H16M32 8H36C38.2091 8 40 9.79086 40 12V16M40 32V36C40 38.2091 38.2091 40 36 40H32M16 40H12C9.79086 40 8 38.2091 8 36V32"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Sculpted optical lenses */}
      <rect
        x="11.5"
        y="19.5"
        width="10"
        height="9"
        rx="4"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <rect
        x="26.5"
        y="19.5"
        width="10"
        height="9"
        rx="4"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      {/* Nose bridge */}
      <path
        d="M21.5 23C22.4 21.8 25.6 21.8 26.5 23"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Soft lens glint */}
      <path
        d="M14.5 22.8L16.2 21.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

function PhotoboothIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back strip tilted slightly for depth */}
      <rect
        x="20"
        y="8"
        width="18"
        height="30"
        rx="4"
        transform="rotate(8 20 8)"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.5"
      />
      {/* Primary vertical photo strip */}
      <rect
        x="10"
        y="7"
        width="20"
        height="34"
        rx="4.5"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="2.3"
      />
      {/* Two stacked photo frames */}
      <rect
        x="13.8"
        y="11"
        width="12.4"
        height="10.2"
        rx="2"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="13.8"
        y="24"
        width="12.4"
        height="10.2"
        rx="2"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Minimal camera shutter dot */}
      <circle cx="20" cy="37.4" r="1.4" fill="currentColor" />
      {/* Subtle lens highlight inside top frame */}
      <circle cx="22.8" cy="14.2" r="1.3" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

const MODES = [
  {
    href: "/try-on",
    title: "Virtual Try-On",
    subtitle: "Coba frame Lunar langsung di wajahmu lewat kamera.",
    cta: "Mulai Try-On",
    Icon: TryOnIcon,
  },
  {
    href: "/photobooth",
    title: "Lunar Photobooth",
    subtitle: "Ambil pose beruntun dan buat photo strip estetik.",
    cta: "Mulai Photobooth",
    Icon: PhotoboothIcon,
  },
] as const;

export default function StartPage() {
  return (
    <div className="h-dvh w-full flex flex-col bg-[#f7f9fc] text-[#0b1b35] overflow-hidden">
      <Navbar />

      <main className="flex-1 min-h-0 flex flex-col px-5 sm:px-8 py-4 sm:py-6">
        {/* Standardized Top Action Row: Back/Beranda (left) & Katalog (right) as real buttons */}
        <div className="w-full max-w-3xl mx-auto flex items-center justify-between gap-3 shrink-0">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-4 py-2 font-inter text-xs font-semibold text-[#0b1b35] shadow-[0_2px_8px_rgba(11,27,53,0.04)] transition-all hover:border-[#1769ff] hover:text-[#1769ff] active:scale-[0.97]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Beranda</span>
          </a>

          <Link
            href="/katalog"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1769ff]/25 bg-white px-4 py-2 font-inter text-xs font-semibold text-[#1769ff] shadow-[0_2px_8px_rgba(11,27,53,0.04)] transition-all hover:border-[#1769ff] hover:bg-[#1769ff] hover:text-white active:scale-[0.97]"
          >
            <span>Katalog</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex-1 min-h-0 w-full max-w-3xl mx-auto flex flex-col justify-center gap-5 sm:gap-8">
          {/* Clean Heading - No Eyebrow Text */}
          <div className="text-center space-y-1.5 sm:space-y-2.5 max-w-lg mx-auto">
            <h1 className="font-inter text-[26px] sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.15] text-[#0b1b35]">
              Pilih pengalamanmu.
            </h1>
            <p className="text-[13px] sm:text-[15px] text-[#526175] leading-relaxed">
              Coba kecocokan frame secara langsung atau buat photo strip dari browser.
            </p>
          </div>

          {/* Two Clean, Interactive, Zero-Scroll Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
            {MODES.map(({ href, title, subtitle, cta, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group relative flex flex-row md:flex-col items-center md:items-start justify-between gap-4 md:gap-7 rounded-[22px] sm:rounded-[26px] border border-[#dce4ee] bg-white p-4 sm:p-7 text-left shadow-[0_8px_24px_rgba(11,27,53,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-[#1769ff] hover:shadow-[0_18px_36px_rgba(23,105,255,0.12)] active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769ff]"
              >
                <div className="flex flex-row md:flex-col items-center md:items-start gap-4 md:gap-5 min-w-0 flex-1">
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-[#edf3ff] text-[#1769ff] border border-[#dce4ee]/70 transition-all duration-200 group-hover:bg-[#1769ff] group-hover:text-white group-hover:border-[#1769ff] group-hover:scale-105">
                    <Icon className="h-8 w-8 sm:h-9 sm:w-9" />
                  </div>

                  <div className="space-y-0.5 sm:space-y-1.5 min-w-0">
                    <h2 className="font-inter text-[17px] sm:text-[22px] font-semibold tracking-tight text-[#0b1b35] group-hover:text-[#1769ff] transition-colors">
                      {title}
                    </h2>
                    <p className="text-[12.5px] sm:text-[14px] text-[#526175] leading-snug sm:leading-relaxed">
                      {subtitle}
                    </p>
                  </div>
                </div>

                {/* Mobile compact arrow circle / Desktop crisp pill CTA */}
                <span className="flex md:hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dce4ee] bg-[#f7f9fc] text-[#1769ff] transition-colors group-hover:bg-[#1769ff] group-hover:text-white group-hover:border-[#1769ff]">
                  <ArrowUpRight className="h-4.5 w-4.5" />
                </span>

                <span className="hidden md:inline-flex items-center gap-2 rounded-xl border border-[#1769ff] bg-transparent px-4 py-2.5 font-inter text-xs font-semibold text-[#1769ff] transition-colors duration-200 group-hover:bg-[#1769ff] group-hover:text-white">
                  <span>{cta}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Minimal Privacy Note */}
          <div className="flex items-center justify-center gap-1.5 pt-1 text-[11.5px] sm:text-xs text-[#687587] text-center">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1769ff]" aria-hidden="true" />
            <span>Kamera diproses langsung di perangkatmu.</span>
          </div>
        </div>
      </main>
    </div>
  );
}

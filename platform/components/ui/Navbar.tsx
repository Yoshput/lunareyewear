"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  Eye,
  Glasses,
  Menu,
  X,
} from "lucide-react";

const TRAILING_ITEMS = [
  { label: "Virtual try-on", href: "/try-on", external: false },
  { label: "Photobooth", href: "/photobooth", external: false },
  { label: "Home Service", href: "/home-service", external: false },
  { label: "Sponsor", href: "/sponsor", external: false },
  { label: "FAQ", href: "/#faq", external: true },
  { label: "Kunjungi kami", href: "/#visit", external: true },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setCatalogOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setCatalogOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isCatalogActive =
    Boolean(pathname?.startsWith("/katalog")) ||
    Boolean(pathname?.startsWith("/softlens"));

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return Boolean(pathname?.startsWith(href));
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 h-[74px] lg:h-[84px] w-full bg-white/96 backdrop-blur-md border-b border-[#e9ecec]">
        <div className="flex h-full w-full items-center justify-between gap-4 px-5 lg:px-[48px]">
          {/* Left: Official Lunar Eyewear Logo -> always goes to unified landing `/` */}
          <a
            href="/"
            aria-label="Beranda Lunar Eyewear"
            className="inline-flex items-center shrink-0 focus:outline-none"
          >
            <Image
              src="/brand/lunar-logo.png"
              alt="Lunar Eyewear"
              width={150}
              height={150}
              className="h-[38px] lg:h-[44px] w-auto object-contain"
              priority
            />
          </a>

          {/* Right: Pixel-identical Desktop Navigation matching Landing Page `/` */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-[18px] xl:gap-[28px] text-[13px] font-medium leading-none text-[#0b1b35]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            <a
              href="/"
              className={`relative inline-flex items-center gap-1.5 py-3 font-medium transition-colors whitespace-nowrap ${
                pathname === "/"
                  ? "text-[#1769ff] after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-1 after:h-[2px] after:rounded-full after:bg-[#1769ff]"
                  : "text-[#0b1b35]/85 hover:text-[#1769ff]"
              }`}
            >
              <span>Beranda</span>
            </a>

            {/* Katalog Hover & Click Dropdown */}
            <div
              className="relative inline-flex items-center"
              onMouseEnter={() => setCatalogOpen(true)}
              onMouseLeave={() => setCatalogOpen(false)}
            >
              <button
                type="button"
                aria-expanded={catalogOpen}
                aria-haspopup="menu"
                onClick={() => setCatalogOpen((v) => !v)}
                className={`relative inline-flex items-center gap-1.5 py-3 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isCatalogActive
                    ? "text-[#1769ff] after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-1 after:h-[2px] after:rounded-full after:bg-[#1769ff]"
                    : "text-[#0b1b35]/85 hover:text-[#1769ff]"
                }`}
              >
                <span>Katalog</span>
                <ChevronDown
                  className={`h-[14px] w-[14px] shrink-0 transition-transform duration-200 ${
                    catalogOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              <div
                role="menu"
                aria-label="Pilihan Katalog"
                className={`absolute top-full left-1/2 -translate-x-1/2 w-[264px] rounded-[18px] border border-[#dce4ee] bg-white p-2 shadow-[0_18px_40px_rgba(11,27,53,0.12)] transition-all duration-180 z-50 ${
                  catalogOpen
                    ? "opacity-100 visible pointer-events-auto translate-y-0"
                    : "opacity-0 invisible pointer-events-none translate-y-1.5"
                }`}
              >
                <Link
                  href="/katalog"
                  role="menuitem"
                  onClick={() => setCatalogOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    pathname?.startsWith("/katalog")
                      ? "bg-[#edf3ff] text-[#1769ff]"
                      : "text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                  }`}
                >
                  <span
                    className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
                      pathname?.startsWith("/katalog")
                        ? "border-[#1769ff] bg-[#1769ff] text-white"
                        : "border-[#dce4ee] bg-[#f7f9fc] text-[#1769ff] group-hover:border-[#1769ff] group-hover:bg-[#1769ff] group-hover:text-white"
                    }`}
                  >
                    <Glasses className="h-[15px] w-[15px]" />
                  </span>
                  <span>
                    <strong className="block text-[13px] font-semibold leading-tight">
                      Katalog Kacamata
                    </strong>
                    <small className="mt-0.5 block font-sans text-[11px] font-normal text-[#687587] leading-snug">
                      Frame optik &amp; sunglasses Lunar
                    </small>
                  </span>
                </Link>

                <Link
                  href="/softlens"
                  role="menuitem"
                  onClick={() => setCatalogOpen(false)}
                  className={`group mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    pathname?.startsWith("/softlens")
                      ? "bg-[#edf3ff] text-[#1769ff]"
                      : "text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                  }`}
                >
                  <span
                    className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
                      pathname?.startsWith("/softlens")
                        ? "border-[#1769ff] bg-[#1769ff] text-white"
                        : "border-[#dce4ee] bg-[#f7f9fc] text-[#1769ff] group-hover:border-[#1769ff] group-hover:bg-[#1769ff] group-hover:text-white"
                    }`}
                  >
                    <Eye className="h-[15px] w-[15px]" />
                  </span>
                  <span>
                    <strong className="block text-[13px] font-semibold leading-tight">
                      Katalog Softlens
                    </strong>
                    <small className="mt-0.5 block font-sans text-[11px] font-normal text-[#687587] leading-snug">
                      Softlens harian &amp; cairan perawatan
                    </small>
                  </span>
                </Link>
              </div>
            </div>

            {TRAILING_ITEMS.map((item) => {
              const active = isActive(item.href);
              const cls = `relative inline-flex items-center gap-1.5 py-3 font-medium transition-colors whitespace-nowrap ${
                active
                  ? "text-[#1769ff] after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-1 after:h-[2px] after:rounded-full after:bg-[#1769ff]"
                  : "text-[#0b1b35]/85 hover:text-[#1769ff]"
              }`;
              return item.external ? (
                <a key={item.href} href={item.href} className={cls}>
                  <span>{item.label}</span>
                </a>
              ) : (
                <Link key={item.href} href={item.href} className={cls}>
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <a
              href="/#booking"
              className="ml-2 inline-flex items-center gap-2 border-b-[1.5px] border-[#1769ff]/45 pb-1.5 text-[13px] font-semibold leading-none text-[#1769ff] hover:border-[#1769ff] transition-colors whitespace-nowrap"
            >
              <span>Jadwalkan cek mata</span>
              <ArrowUpRight className="h-[15px] w-[15px]" />
            </a>
          </nav>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup navigasi" : "Buka navigasi"}
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-11 w-11 items-center justify-center rounded-full border border-[#dce4ee] bg-white text-[#0b1b35] hover:border-[#1769ff] hover:text-[#1769ff] transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Exact spacer matching fixed header */}
      <div className="h-[74px] lg:h-[84px] w-full" aria-hidden="true" />

      {/* Clean Minimal Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#0b1b35]/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu Navigasi Lunar Eyewear"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[320px] flex-col bg-white border-l border-[#dce4ee] shadow-2xl"
          >
            <div className="flex h-[74px] items-center justify-between border-b border-[#e9ecec] px-5">
              <a
                href="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center"
              >
                <Image
                  src="/brand/lunar-logo.png"
                  alt="Lunar Eyewear"
                  width={120}
                  height={120}
                  className="h-9 w-auto object-contain"
                />
              </a>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dce4ee] text-[#0b1b35]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-1"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              <a
                href="/"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-3 text-sm transition-colors ${
                  pathname === "/"
                    ? "bg-[#edf3ff] text-[#1769ff] font-semibold"
                    : "font-medium text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                }`}
              >
                <span>Beranda</span>
              </a>

              {/* Mobile Accordion for Katalog */}
              <div className="flex flex-col">
                <button
                  type="button"
                  aria-expanded={mobileCatalogOpen}
                  onClick={() => setMobileCatalogOpen((v) => !v)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm transition-colors cursor-pointer ${
                    isCatalogActive
                      ? "bg-[#edf3ff] text-[#1769ff] font-semibold"
                      : "font-medium text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                  }`}
                >
                  <span>Katalog</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileCatalogOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileCatalogOpen && (
                  <div className="ml-2.5 mt-1 mb-1 flex flex-col gap-0.5 border-l-2 border-[#edf3ff] pl-3.5">
                    <Link
                      href="/katalog"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] transition-colors ${
                        pathname?.startsWith("/katalog")
                          ? "bg-[#edf3ff] text-[#1769ff] font-semibold"
                          : "font-medium text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                      }`}
                    >
                      <Glasses className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Katalog Kacamata</span>
                    </Link>
                    <Link
                      href="/softlens"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] transition-colors ${
                        pathname?.startsWith("/softlens")
                          ? "bg-[#edf3ff] text-[#1769ff] font-semibold"
                          : "font-medium text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Katalog Softlens</span>
                    </Link>
                  </div>
                )}
              </div>

              {TRAILING_ITEMS.map((item) => {
                const active = isActive(item.href);
                const cls = `flex items-center gap-2 rounded-xl px-3.5 py-3 text-sm transition-colors ${
                  active
                    ? "bg-[#edf3ff] text-[#1769ff] font-semibold"
                    : "font-medium text-[#0b1b35] hover:bg-[#edf3ff] hover:text-[#1769ff]"
                }`;
                return item.external ? (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cls}
                  >
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cls}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="mt-4 pt-4 border-t border-[#e9ecec]">
                <a
                  href="/#booking"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#1769ff] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1052d4] transition-colors"
                >
                  <span>Jadwalkan cek mata</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

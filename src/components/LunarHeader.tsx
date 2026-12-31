import { useEffect, useRef, useState } from "react";

import "./lunar-header.css";
const glyphs = {
  Menu: "M4 5h16M4 12h16M4 19h16",
  X: "M5 5l14 14M5 19L19 5",
  ArrowUpRight: "M5 19L19 5M6 5h13v13",
  ChevronDown: "M6 9l6 6 6-6",
  Eye: "M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  Glasses:
    "M10 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0M22 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0M10 14q2-2 4 0M2 14L5 5h2M22 14L19 5h-2",
};
function NavIcon({
  name,
  size,
  className,
}: {
  name: keyof typeof glyphs;
  size: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={glyphs[name]} />
    </svg>
  );
}
type Language = "id" | "en";
type Props = {
  language: Language;
  setLanguage: (lang: Language) => void;
  pathname: string;
  onBook: () => void;
  tryOn?: boolean;
  photobooth?: boolean;
};
export default function LunarHeader({
  language,
  setLanguage,
  pathname,
  onBook,
  tryOn = true,
  photobooth = true,
}: Props) {
  const [open, setOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);
  const catalog =
    pathname.startsWith("/katalog") || pathname.startsWith("/softlens");
  useEffect(() => {
    if (!open && !catalogOpen) return;
    const previous = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (catalogOpen) trigger.current?.focus();
        setOpen(false);
        setCatalogOpen(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", esc);
      if (open) document.body.style.overflow = previous;
    };
  }, [open, catalogOpen]);
  const trailingItems: Array<{ label: string; href: string }> = [
    ...(tryOn ? [{ label: "Virtual try-on", href: "/try-on" }] : []),
    ...(photobooth ? [{ label: "Photobooth", href: "/photobooth" }] : []),
    { label: "Home Service", href: "/home-service" },
    { label: "Sponsor", href: "/sponsor" },
    { label: "FAQ", href: "/#faq" },
    {
      label: language === "id" ? "Kunjungi kami" : "Visit us",
      href: "/#visit",
    },
  ];

  const langToggle = (
    <div
      className="lunar-lang-toggle"
      role="group"
      aria-label={language === "id" ? "Pilih bahasa" : "Choose language"}
    >
      <button
        type="button"
        className={"lunar-lang-btn" + (language === "id" ? " active" : "")}
        aria-pressed={language === "id"}
        onClick={() => setLanguage("id")}
      >
        ID
      </button>
      <button
        type="button"
        className={"lunar-lang-btn" + (language === "en" ? " active" : "")}
        aria-pressed={language === "en"}
        onClick={() => setLanguage("en")}
      >
        EN
      </button>
    </div>
  );

  return (
    <>
      <header className="lunar-unified-header">
        <div className="lunar-unified-header-inner">
          <a
            className="lunar-unified-logo"
            href="/"
            aria-label={
              language === "id" ? "Beranda Lunar Eyewear" : "Lunar Eyewear home"
            }
          >
            <img
              className="official-logo"
              src="/brand/lunar-logo.webp"
              loading="lazy"
              decoding="async"
              alt="Lunar Eyewear"
              width="160"
              height="91"
            />
          </a>

          <nav
            className="lunar-unified-nav"
            aria-label={
              language === "id" ? "Navigasi Utama" : "Main Navigation"
            }
          >
            <a
              href="/"
              className={
                "lunar-unified-link" + (pathname === "/" ? " active" : "")
              }
            >
              <span>{language === "id" ? "Beranda" : "Home"}</span>
            </a>

            <div
              className={"lunar-nav-dropdown" + (catalogOpen ? " open" : "")}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setCatalogOpen(true);
              }}
              onPointerLeave={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  !e.currentTarget.contains(document.activeElement)
                )
                  setCatalogOpen(false);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setCatalogOpen(false);
              }}
            >
              <button
                type="button"
                className={
                  "lunar-unified-link lunar-nav-dropdown-trigger" +
                  (catalog ? " active" : "")
                }
                ref={trigger}
                aria-expanded={catalogOpen}
                aria-haspopup="menu"
                onClick={(e) =>
                  setCatalogOpen(
                    e.detail > 0 && matchMedia("(hover: hover)").matches
                      ? true
                      : !catalogOpen,
                  )
                }
              >
                <span>{language === "id" ? "Katalog" : "Catalog"}</span>
                <NavIcon
                  name="ChevronDown"
                  size={14}
                  className="lunar-dropdown-caret"
                  aria-hidden="true"
                />
              </button>
              <div
                className="lunar-dropdown-panel"
                role="menu"
                aria-label={
                  language === "id" ? "Pilihan Katalog" : "Catalog Options"
                }
              >
                <a
                  href="/katalog"
                  role="menuitem"
                  className="lunar-dropdown-item"
                  onClick={() => setCatalogOpen(false)}
                >
                  <span className="lunar-dropdown-icon">
                    <NavIcon name="Glasses" size={15} />
                  </span>
                  <span>
                    <strong>
                      {language === "id"
                        ? "Katalog Kacamata"
                        : "Eyeglasses Catalog"}
                    </strong>
                    <small>
                      {language === "id"
                        ? "Frame optik & sunglasses Lunar"
                        : "Lunar optical & sun frames"}
                    </small>
                  </span>
                </a>
                <a
                  href="/softlens"
                  role="menuitem"
                  className="lunar-dropdown-item"
                  onClick={() => setCatalogOpen(false)}
                >
                  <span className="lunar-dropdown-icon">
                    <NavIcon name="Eye" size={15} />
                  </span>
                  <span>
                    <strong>
                      {language === "id"
                        ? "Katalog Softlens"
                        : "Contact Lens Catalog"}
                    </strong>
                    <small>
                      {language === "id"
                        ? "Softlens harian & cairan perawatan"
                        : "Daily lenses & care solutions"}
                    </small>
                  </span>
                </a>
              </div>
            </div>

            {trailingItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={
                  "lunar-unified-link" +
                  (pathname.startsWith(item.href) ? " active" : "")
                }
              >
                <span>{item.label}</span>
              </a>
            ))}

            <button
              type="button"
              className="lunar-unified-cta"
              onClick={() => {
                setOpen(false);
                onBook();
              }}
            >
              <span>
                {language === "id" ? "Jadwalkan cek mata" : "Book an eye check"}
              </span>
              <NavIcon name="ArrowUpRight" size={15} />
            </button>

            {langToggle}
          </nav>

          <div className="lunar-mobile-head-actions">
            {langToggle}
            <button
              type="button"
              className="lunar-unified-burger"
              aria-label={
                language === "en"
                  ? open
                    ? "Close menu"
                    : "Open menu"
                  : open
                    ? "Tutup navigasi"
                    : "Buka navigasi"
              }
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <NavIcon name="X" size={20} />
              ) : (
                <NavIcon name="Menu" size={20} />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="lunar-unified-spacer" aria-hidden="true" />

      {open && (
        <div className="lunar-mobile-drawer-wrap">
          <div
            className="lunar-mobile-backdrop"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              language === "id"
                ? "Menu Navigasi Lunar Eyewear"
                : "Lunar Eyewear navigation"
            }
            className="lunar-mobile-drawer"
          >
            <div className="lunar-mobile-drawer-head">
              <a
                href="/"
                onClick={() => setOpen(false)}
                className="lunar-unified-logo"
              >
                <img
                  className="official-logo"
                  src="/brand/lunar-logo.webp"
                  loading="lazy"
                  decoding="async"
                  alt="Lunar Eyewear"
                  width="120"
                  height="68"
                />
              </a>
              <button
                type="button"
                className="lunar-unified-burger"
                aria-label={language === "en" ? "Close menu" : "Tutup menu"}
                onClick={() => setOpen(false)}
              >
                <NavIcon name="X" size={20} />
              </button>
            </div>
            <nav
              className="lunar-mobile-drawer-nav"
              aria-label={
                language === "id" ? "Navigasi Mobile" : "Mobile Navigation"
              }
            >
              <a
                href="/"
                onClick={() => setOpen(false)}
                className={
                  "lunar-mobile-link" + (pathname === "/" ? " active" : "")
                }
              >
                <span>{language === "id" ? "Beranda" : "Home"}</span>
              </a>

              <div className="lunar-mobile-accordion">
                <button
                  type="button"
                  className={
                    "lunar-mobile-link lunar-mobile-accordion-trigger" +
                    (mobileCatalogOpen ? " open" : "") +
                    (catalog ? " active" : "")
                  }
                  aria-expanded={mobileCatalogOpen}
                  onClick={() => setMobileCatalogOpen((v) => !v)}
                >
                  <span>{language === "id" ? "Katalog" : "Catalog"}</span>
                  <NavIcon
                    name="ChevronDown"
                    size={16}
                    className="lunar-mobile-caret"
                    aria-hidden="true"
                  />
                </button>
                {mobileCatalogOpen && (
                  <div className="lunar-mobile-submenu">
                    <a
                      href="/katalog"
                      onClick={() => setOpen(false)}
                      className="lunar-mobile-sublink"
                    >
                      <NavIcon name="Glasses" size={14} aria-hidden="true" />
                      <span>
                        {language === "id"
                          ? "Katalog Kacamata"
                          : "Eyeglasses Catalog"}
                      </span>
                    </a>
                    <a
                      href="/softlens"
                      onClick={() => setOpen(false)}
                      className="lunar-mobile-sublink"
                    >
                      <NavIcon name="Eye" size={14} aria-hidden="true" />
                      <span>
                        {language === "id"
                          ? "Katalog Softlens"
                          : "Contact Lens Catalog"}
                      </span>
                    </a>
                  </div>
                )}
              </div>

              {trailingItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={
                    "lunar-mobile-link" +
                    (pathname.startsWith(item.href) ? " active" : "")
                  }
                >
                  <span>{item.label}</span>
                </a>
              ))}
              <div className="lunar-mobile-cta-wrap">
                <button
                  type="button"
                  className="lunar-mobile-cta"
                  onClick={() => {
                    setOpen(false);
                    onBook();
                  }}
                >
                  <span>
                    {language === "id"
                      ? "Jadwalkan cek mata"
                      : "Book an eye check"}
                  </span>
                  <NavIcon name="ArrowUpRight" size={16} />
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

import TegalFooter from "./TegalFooter";
import EyewearViewer from "./EyewearViewer";
import StoreLocation from "./StoreLocation";
import LunarReviews from "./LunarReviews";
import LunarFaq from "./LunarFaq";
import InlineBookingSection from "./InlineBookingSection";
import { useLanguage } from "../i18n/context";
import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  Menu,
  X,
  Heart,
  Plus,
  Eye,
  ChevronDown,
  Glasses,
} from "lucide-react";
import { products, images } from "../data";
import type { Actions } from "../data";
import { useContent } from "../experience/content";
export function Header({ onBook }: Pick<Actions, "onBook">) {
  const { tr, language, setLanguage } = useLanguage();
  const content = useContent();
  const [open, setOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);
  const isLab = location.pathname === "/design-lab";

  if (!isLab) {
    const trailingItems: Array<{ label: string; href: string }> = [
      ...(content.tryOn ? [{ label: "Virtual try-on", href: "/try-on" }] : []),
      ...(content.photobooth ? [{ label: "Photobooth", href: "/photobooth" }] : []),
      { label: "Home Service", href: "/home-service" },
      { label: "Sponsor", href: "/sponsor" },
      { label: "FAQ", href: "/#faq" },
      { label: language === "id" ? "Kunjungi kami" : "Visit us", href: "/#visit" },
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
            <a className="lunar-unified-logo" href="/" aria-label="Beranda Lunar Eyewear">
              <img
                className="official-logo"
                src="/brand/lunar-logo.webp"
                alt="Lunar Eyewear"
                width="160"
                height="91"
              />
            </a>

            <nav className="lunar-unified-nav" aria-label={language === "id" ? "Navigasi Utama" : "Main Navigation"}>
              <a
                href="/"
                className={
                  "lunar-unified-link" +
                  (location.pathname === "/" ? " active" : "")
                }
              >
                <span>{language === "id" ? "Beranda" : "Home"}</span>
              </a>

              <div
                className={"lunar-nav-dropdown" + (catalogOpen ? " open" : "")}
                onMouseEnter={() => setCatalogOpen(true)}
                onMouseLeave={() => setCatalogOpen(false)}
              >
                <button
                  type="button"
                  className="lunar-unified-link lunar-nav-dropdown-trigger"
                  aria-expanded={catalogOpen}
                  aria-haspopup="menu"
                  onClick={() => setCatalogOpen((v) => !v)}
                >
                  <span>{language === "id" ? "Katalog" : "Catalog"}</span>
                  <ChevronDown size={14} className="lunar-dropdown-caret" aria-hidden="true" />
                </button>
                <div className="lunar-dropdown-panel" role="menu" aria-label={language === "id" ? "Pilihan Katalog" : "Catalog Options"}>
                  <a
                    href="/katalog"
                    role="menuitem"
                    className="lunar-dropdown-item"
                    onClick={() => setCatalogOpen(false)}
                  >
                    <span className="lunar-dropdown-icon">
                      <Glasses size={15} />
                    </span>
                    <span>
                      <strong>{language === "id" ? "Katalog Kacamata" : "Eyeglasses Catalog"}</strong>
                      <small>{language === "id" ? "Frame optik & sunglasses Lunar" : "Lunar optical & sun frames"}</small>
                    </span>
                  </a>
                  <a
                    href="/softlens"
                    role="menuitem"
                    className="lunar-dropdown-item"
                    onClick={() => setCatalogOpen(false)}
                  >
                    <span className="lunar-dropdown-icon">
                      <Eye size={15} />
                    </span>
                    <span>
                      <strong>{language === "id" ? "Katalog Softlens" : "Contact Lens Catalog"}</strong>
                      <small>{language === "id" ? "Softlens harian & cairan perawatan" : "Daily lenses & care solutions"}</small>
                    </span>
                  </a>
                </div>
              </div>

              {trailingItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="lunar-unified-link"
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
                <span>{language === "id" ? "Jadwalkan cek mata" : "Book an eye check"}</span>
                <ArrowUpRight size={15} />
              </button>

              {langToggle}
            </nav>

            <div className="lunar-mobile-head-actions">
              {langToggle}
              <button
                type="button"
                className="lunar-unified-burger"
                aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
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
              aria-label="Menu Navigasi Lunar Eyewear"
              className="lunar-mobile-drawer"
            >
              <div className="lunar-mobile-drawer-head">
                <a href="/" onClick={() => setOpen(false)} className="lunar-unified-logo">
                  <img
                    className="official-logo"
                    src="/brand/lunar-logo.webp"
                    alt="Lunar Eyewear"
                    width="120"
                    height="68"
                  />
                </a>
                <button
                  type="button"
                  className="lunar-unified-burger"
                  aria-label="Tutup menu"
                  onClick={() => setOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="lunar-mobile-drawer-nav" aria-label={language === "id" ? "Navigasi Mobile" : "Mobile Navigation"}>
                <a
                  href="/"
                  onClick={() => setOpen(false)}
                  className={"lunar-mobile-link" + (location.pathname === "/" ? " active" : "")}
                >
                  <span>{language === "id" ? "Beranda" : "Home"}</span>
                </a>

                <div className="lunar-mobile-accordion">
                  <button
                    type="button"
                    className={"lunar-mobile-link lunar-mobile-accordion-trigger" + (mobileCatalogOpen ? " open" : "")}
                    aria-expanded={mobileCatalogOpen}
                    onClick={() => setMobileCatalogOpen((v) => !v)}
                  >
                    <span>{language === "id" ? "Katalog" : "Catalog"}</span>
                    <ChevronDown size={16} className="lunar-mobile-caret" aria-hidden="true" />
                  </button>
                  {mobileCatalogOpen && (
                    <div className="lunar-mobile-submenu">
                      <a
                        href="/katalog"
                        onClick={() => setOpen(false)}
                        className="lunar-mobile-sublink"
                      >
                        <Glasses size={14} aria-hidden="true" />
                        <span>{language === "id" ? "Katalog Kacamata" : "Eyeglasses Catalog"}</span>
                      </a>
                      <a
                        href="/softlens"
                        onClick={() => setOpen(false)}
                        className="lunar-mobile-sublink"
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>{language === "id" ? "Katalog Softlens" : "Contact Lens Catalog"}</span>
                      </a>
                    </div>
                  )}
                </div>

                {trailingItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="lunar-mobile-link"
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
                    <span>{language === "id" ? "Jadwalkan cek mata" : "Book an eye check"}</span>
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </>
    );
  }

  const navItems: [string, string][] = [
    ["Collections", "collections"],
    ["Virtual try-on", "/try-on"],
    ["Photobooth", "/photobooth"],
    ["Our story", "story"],
    ["Eye care", "care"],
    ["Visit us", "visit"],
  ];
  return (
    <header className="site-header">
      <a className="wordmark" href="/" aria-label={tr("Lunar Eyewear home")}>
        <img
          className="official-logo"
          src="/brand/lunar-logo.png"
          alt="Lunar Eyewear"
          width="150"
          height="150"
        />
      </a>
      <button
        className="menu-button icon-button"
        aria-label={tr(open ? "Close navigation" : "Open navigation")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? "open" : ""} aria-label={tr("Main navigation")}>
        {navItems
          .filter(([, id]) =>
            id === "/try-on"
              ? content.tryOn
              : id === "/photobooth"
                ? content.photobooth
                : true,
          )
          .map(([name, id]) => (
            <a
              key={id}
              href={id.startsWith("/") ? id : "#" + id}
              onClick={() => setOpen(false)}
            >
              {tr(name)}
            </a>
          ))}
        <button onClick={() => setLanguage(language === "id" ? "en" : "id")}>
          {language === "id" ? "EN" : "ID"}
        </button>
        <button
          className="nav-book"
          onClick={() => {
            setOpen(false);
            onBook();
          }}
        >
          {tr("Book an eye check ")}
          <ArrowUpRight size={15} />
        </button>
      </nav>
    </header>
  );
}
export function HeroLinks({
  onBook,
}: Pick<Actions, "onBook" | "onStudio">) {
  const { tr, language } = useLanguage();
  const isLab = location.pathname === "/design-lab";
  return (
    <div className="hero-links">
      {isLab ? (
        <a className="button dark" href="#collections">
          {tr("Find your frame ")}
          <ArrowUpRight size={17} />
        </a>
      ) : (
        <a className="button stroke-cta" href="/start">
          <span>
            {language === "id"
              ? "Mulai Try-On / Photobooth"
              : "Start Try-On / Photobooth"}
          </span>
          <ArrowUpRight size={17} />
        </a>
      )}
      <button
        className={isLab ? "text-button" : "button hero-book-cta"}
        onClick={onBook}
      >
        <span>{tr("Book an eye check ")}</span>
        <ArrowUpRight size={17} />
      </button>
    </div>
  );
}
export function ProductImage({ variant }: { variant: string }) {
  return <EyewearViewer variant={variant} />;
}
export function Collections() {
  const { tr } = useLanguage();
  return (
    <section id="collections" className="collections section">
      <div className="section-heading">
        <div>
          <h2>{tr("Find your kind of Lunar.")}</h2>
        </div>
        <a href="#products" className="text-button">
          {tr("Explore the collection ")}
          <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="collection-grid">
        {[
          {
            name: "Everyday, elevated.",
            kind: "01 / OPTICAL",
            image: images.optical,
            filter: "Optical",
          },
          {
            name: "A sunnier outlook.",
            kind: "02 / SUN COLLECTION",
            image: images.sun,
            filter: "Sun",
          },
        ].map((c) => (
          <a
            className="collection-tile"
            key={tr(c.kind)}
            href={"#products?" + c.filter}
            onClick={(e) => {
              e.preventDefault();
              window.dispatchEvent(
                new CustomEvent("collection-filter", { detail: c.filter }),
              );
              document
                .getElementById("products")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <img
              src={c.image}
              alt={tr(c.filter) + " " + tr("demo frames")}
              loading="lazy"
            />
            <div>
              <h3>{tr(c.name)}</h3>
            </div>
            <span className="circle-arrow">
              <ArrowUpRight size={21} />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
export function Products({ onProduct }: Pick<Actions, "onProduct">) {
  const { tr, language } = useLanguage();
  const [filter, setFilter] = useState("All frames");
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const fn = (e: Event) => setFilter((e as CustomEvent<string>).detail);
    window.addEventListener("collection-filter", fn);
    return () => window.removeEventListener("collection-filter", fn);
  }, []);
  return (
    <section id="products" className="products section">
      <div className="section-heading">
        <div>
          <h2>{tr("The everyday edit.")}</h2>
        </div>
        <div className="filter-group" aria-label={tr("Filter products")}>
          {["All frames", "Optical", "Sun"].map((f) => (
            <button
              key={tr(f)}
              aria-pressed={filter === f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {tr(f)}
            </button>
          ))}
        </div>
      </div>
      <p className="demo-note">
        {tr(
          "Concept collection · All names and specifications are illustrative, not Lunar inventory. ",
        )}
      </p>
      <div className="product-grid">
        {products
          .filter((p) => filter === "All frames" || p.type === filter)
          .map((p) => (
            <article className="product-card" key={p.id}>
              <div className="product-photo">
                <button
                  className="product-open"
                  onClick={() => onProduct(p)}
                  aria-label={tr("Preview") + " " + p.name}
                >
                  <img
                    src={p.image}
                    alt={tr(p.shape) + " " + tr("demo eyewear")}
                    loading="lazy"
                  />
                  <span className="quick-view">
                    {tr("Explore frame ")}
                    <Plus size={16} />
                  </span>
                </button>
                <button
                  className={
                    "favorite icon-button " +
                    (saved.includes(p.id) ? "saved" : "")
                  }
                  aria-label={
                    tr(saved.includes(p.id) ? "Unsave" : "Save") + " " + p.name
                  }
                  aria-pressed={saved.includes(p.id)}
                  onClick={() =>
                    setSaved((s) =>
                      s.includes(p.id)
                        ? s.filter((id) => id !== p.id)
                        : [...s, p.id],
                    )
                  }
                >
                  <Heart size={18} />
                </button>
              </div>
              <div className="product-info">
                <div>
                  <h3>{p.name}</h3>
                  <p>{tr(p.shape)}</p>
                </div>
                <span className="eyebrow">
                  {tr("DEMO ")}
                  {p.id}
                </span>
              </div>
            </article>
          ))}
      </div>
      <p className="save-status" role="status">
        {saved.length > 0
          ? language === "id"
            ? `${saved.length} bingkai disimpan untuk eksplorasi ini.`
            : `${saved.length} frame${saved.length > 1 ? "s" : ""} saved for this exploration.`
          : ""}
      </p>
    </section>
  );
}
export function Story() {
  const { tr } = useLanguage();
  const isLab = location.pathname === "/design-lab";

  if (!isLab) {
    return (
      <section className="story section story-editorial" id="story">
        <div className="story-parallax-stage" aria-label={tr("Lunar Eyewear signature frames")}>
          <div className="story-orb-glow" data-story-layer="glow" aria-hidden="true" />
          <div className="story-orb-ring" data-story-layer="ring" aria-hidden="true" />

          <img
            className="story-frame-back"
            data-story-layer="back"
            src="/images/story/cateye-cutout.webp"
            alt={tr("Cat-Eye Pastel frame cutout")}
            width="860"
            height="311"
            loading="lazy"
            decoding="async"
          />
          <img
            className="story-frame-front"
            data-story-layer="front"
            src="/images/story/aviator-cutout.webp"
            alt={tr("Aviator Silver frame cutout")}
            width="960"
            height="353"
            loading="lazy"
            decoding="async"
          />
          <div className="story-frame-shadow" data-story-layer="shadow" aria-hidden="true" />
        </div>

        <div className="story-copy">
          <h2>
            {tr("Good design. ")}
            <br />
            {tr("A personal point of view. ")}
          </h2>
          <p>
            {tr(
              "Kacamata bukan sekadar cara melihat. Ia adalah bagian dari cara kamu mengekspresikan diri. ",
            )}
          </p>
          <p>
            {tr(
              "Di Lunar, kami merancang pengalaman memilih frame yang lebih personal, tenang, dan penuh pertimbangan. Melayani seluruh Indonesia hingga pengiriman mancanegara. ",
            )}
          </p>
          <span className="story-meta-since">
            {tr("Since February 2025")} · Lunar Eyewear
          </span>
          <a href="#visit" className="button stroke-cta story-cta-btn">
            <span>{tr("Get to know Lunar ")}</span>
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="story section" id="story">
      <div className="story-art">
        <img
          className="story-store-photo"
          src="/images/gallery/amanda-lunar.webp"
          alt={tr("Amanda wearing Lunar Eyewear")}
          width="566"
          height="575"
          loading="lazy"
          decoding="async"
        />
        <span className="art-caption">
          {tr("A REAL SPACE. YOUR OWN PERSPECTIVE.")}
        </span>
      </div>
      <div className="story-copy">
        <h2>
          {tr("Good design. ")}
          <br />
          {tr("A personal point of view. ")}
        </h2>
        <p>
          {tr(
            "Kacamata bukan sekadar cara melihat. Ia adalah bagian dari cara kamu mengekspresikan diri. ",
          )}
        </p>
        <p>
          {tr(
            "Di Lunar, kami merancang pengalaman memilih frame yang lebih personal, tenang, dan penuh pertimbangan. Melayani seluruh Indonesia hingga pengiriman mancanegara. ",
          )}
        </p>
        <span className="demo-note">
          {tr("Proposed brand story · Editorial direction for review. ")}
        </span>
        <a href="#visit" className="text-button">
          {tr("Get to know Lunar ")}
          <ArrowUpRight size={17} />
        </a>
      </div>
    </section>
  );
}
export function Care({ onBook }: Pick<Actions, "onBook">) {
  const { tr } = useLanguage();
  return (
    <section id="care" className="care section">
      <div className="care-intro">
        <h2>
          {tr("A little care. ")}
          <br />
          {tr("A clearer tomorrow. ")}
        </h2>
        <p>
          {tr(
            "Mulai dari percakapan tentang kebutuhan penglihatanmu. Jelajahi contoh alur kunjungan sebelum membuat janji yang sesungguhnya. ",
          )}
        </p>
        <button onClick={onBook} className="button dark">
          {tr("Explore an eye check ")}
          <ArrowUpRight size={17} />
        </button>
      </div>
      <div className="care-steps">
        {[
          [
            "01",
            "Let’s talk about you.",
            "Ceritakan kebiasaan harian dan kebutuhan visualmu.",
          ],
          [
            "02",
            "Make room for clarity.",
            "Diskusikan pemeriksaan dan pilihan lensa dengan tim optik.",
          ],
          [
            "03",
            "Find a comfortable fit.",
            "Eksplorasi bentuk frame yang terasa pas untukmu.",
          ],
        ].map(([n, title, d]) => (
          <div key={n}>
            <span>{n}</span>
            <div>
              <h3>{tr(title)}</h3>
              <p>{tr(d)}</p>
            </div>
            <Eye size={20} />
          </div>
        ))}
        <p className="demo-note">
          {tr(
            "Illustrative visit journey. Confirm available services with Lunar. ",
          )}
        </p>
      </div>
    </section>
  );
}
export function Visit({ onBook }: Pick<Actions, "onBook" | "onContact">) {
  const { tr } = useLanguage();
  const isLab = location.pathname === "/design-lab";
  return (
    <>
      {!isLab && <LunarReviews />}
      {!isLab && <LunarFaq />}
      {isLab ? (
        <section className="booking-banner section" id="booking">
          <h2>{tr("Let’s find your clarity.")}</h2>
          <button className="button light" onClick={onBook}>
            {tr("Book an eye check ")}
            <ArrowUpRight size={18} />
          </button>
          <p>{tr("Try the booking experience · Front-end demo only")}</p>
        </section>
      ) : (
        <InlineBookingSection />
      )}
      <StoreLocation />
    </>
  );
}
export function Footer(props: Pick<Actions, "onContact">) {
  return <TegalFooter {...props} />;
}

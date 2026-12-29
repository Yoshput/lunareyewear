import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";

interface SkyCard {
  id: string;
  src: string;
  alt: string;
  title: string;
  sub: string;
  href: string;
  /** Desktop horizontal offset from center (-46 to +46 vw%) */
  x: number;
  /** Vertical offset in % inside stage */
  y: number;
  /** Staggered depth offset (0 = arrives first, 1 = arrives later) */
  depthOffset: number;
  size: "portrait" | "wide" | "square";
  featured?: boolean;
}

const SKY_CARDS: SkyCard[] = [
  {
    id: "amanda",
    src: "/images/gallery/amanda-lunar.webp",
    alt: "Amanda mengenakan koleksi frame transparan Lunar Eyewear",
    title: "Amanda · Face of Lunar",
    sub: "Clear Round Collection",
    href: "/katalog",
    x: 0,
    y: 62,
    depthOffset: 0.04,
    size: "portrait",
    featured: true,
  },
  {
    id: "orbit-sky",
    src: "/images/orbit.webp",
    alt: "The Orbit smoke acetate frame",
    title: "The Orbit",
    sub: "Smoke Panto",
    href: "/katalog",
    x: -29,
    y: 44,
    depthOffset: 0.16,
    size: "wide",
  },
  {
    id: "studio-sky",
    src: "/images/studio.webp",
    alt: "The Studio minimal silver round frame",
    title: "The Studio",
    sub: "Minimal Round",
    href: "/katalog",
    x: 29,
    y: 46,
    depthOffset: 0.24,
    size: "wide",
  },
  {
    id: "boutique-1",
    src: "/images/gallery/lunar-mirror.webp",
    alt: "Meja island dan cermin setengah bulan khas Lunar Eyewear",
    title: "Cermin Signature",
    sub: "Desain display ikonik",
    href: "/katalog",
    x: -31,
    y: 78,
    depthOffset: 0.34,
    size: "portrait",
  },
  {
    id: "sol-sky",
    src: "/images/sol.webp",
    alt: "The Sol tortoise sun frame",
    title: "The Sol",
    sub: "Tortoise Sun",
    href: "/katalog",
    x: 31,
    y: 78,
    depthOffset: 0.42,
    size: "wide",
  },
  {
    id: "campaign-sky",
    src: "/images/gallery/lunar-hall.webp",
    alt: "Ruang utama galeri Lunar Eyewear dengan neon bulan sabit",
    title: "Ruang Kurasi",
    sub: "Seluruh Indonesia & Dunia",
    href: "/start",
    x: -16,
    y: 78,
    depthOffset: 0.52,
    size: "square",
  },
  {
    id: "storefront-sky",
    src: "/images/gallery/lunar-cashier.webp",
    alt: "Meja kasir dan customer service Lunar Eyewear",
    title: "Lunar Care",
    sub: "Konsultasi & fitting",
    href: "/try-on",
    x: 18,
    y: 76,
    depthOffset: 0.58,
    size: "square",
  },
];

export default function SkyGallery() {
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const totalScroll = Math.max(1, section.offsetHeight - vh);
      const rawProgress = Math.max(0, Math.min(1, -rect.top / totalScroll));
      const isMobile = window.innerWidth < 768;

      for (let i = 0; i < SKY_CARDS.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const c = SKY_CARDS[i];

        // Map scroll progress into each card's Z flight out of the sky toward the viewer
        const start = c.depthOffset * 0.55;
        const end = Math.min(1, start + 0.52);
        const local = Math.max(0, Math.min(1, (rawProgress - start) / (end - start)));
        // Smooth ease-out cubic
        const eased = 1 - Math.pow(1 - local, 3);

        const z = -620 + eased * 720; // comes from deep sky (-620px) forward (+100px)
        const scale = isMobile
          ? 0.54 + eased * 0.38
          : 0.46 + eased * 0.5;
        const spreadX = isMobile ? c.x * 0.42 : c.x;
        const spreadMul = 0.7 + eased * 0.32;
        const tx = spreadX * spreadMul;
        const ty = (1 - eased) * 18 + (eased > 0.85 ? (eased - 0.85) * 32 : 0);

        const fadeIn = Math.min(1, local * 2.2);
        const fadeOut = local > 0.9 ? Math.max(0.25, 1 - (local - 0.9) * 6) : 1;
        const opacity = c.featured ? Math.max(0.35, fadeIn * fadeOut) : fadeIn * fadeOut;

        el.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(eased * 100) + (c.featured ? 15 : 0));
        el.style.pointerEvents = local > 0.25 ? "auto" : "none";
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="sky-gallery"
      className="sky-gallery-track"
      aria-label={
        language === "id"
          ? "Galeri Visual Interaktif Lunar Eyewear"
          : "Interactive Lunar Eyewear Visual Gallery"
      }
    >
      <div className="sky-gallery-sticky">
        <div className="sky-atmosphere" aria-hidden="true" />

        <div className="sky-heading">
          <h2>
            {language === "id"
              ? "Perspektif baru, terasa nyata."
              : "A new perspective, brought closer."}
          </h2>
          <p>
            {language === "id"
              ? "Scroll perlahan untuk menjelajahi koleksi frame, model, dan ruang kurasi Lunar Eyewear."
              : "Scroll gently to drift through Lunar Eyewear frames, models, and curated spaces."}
          </p>
        </div>

        <div className="sky-stage">
          {SKY_CARDS.map((card, i) => (
            <a
              key={card.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              href={card.href}
              className={`sky-card sky-card-${card.size}${card.featured ? " is-featured" : ""}`}
              style={{ top: `${card.y}%`, left: "50%" }}
            >
              <div className="sky-card-media">
                <img src={card.src} alt={card.alt} loading="lazy" decoding="async" />
              </div>
              <div className="sky-card-meta">
                <div>
                  <strong>{card.title}</strong>
                  <span>{card.sub}</span>
                </div>
                <ArrowUpRight size={14} />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

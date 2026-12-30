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
  x: number;
  y: number;
  depthOffset: number;
  size: "portrait" | "wide" | "square";
  featured?: boolean;
  tiltDir: number;
  w: number;
  h: number;
}

const SKY_CARDS: SkyCard[] = [
  {
    id: "amanda",
    src: "/images/gallery/amanda-vest-portrait.webp",
    alt: "Amanda mengenakan koleksi frame Lunar Eyewear",
    title: "Amanda · Face of Lunar",
    sub: "Signature Optical Series",
    href: "/katalog",
    x: 0,
    y: 62,
    depthOffset: 0.02,
    size: "portrait",
    featured: true,
    tiltDir: 0,
    w: 720,
    h: 900,
  },
  {
    id: "mirror-sky",
    src: "/images/atelier/store-island.webp",
    alt: "Meja island dan cermin setengah bulan khas Lunar Eyewear",
    title: "Cermin Signature",
    sub: "Desain display ikonik",
    href: "/#atelier",
    x: -30,
    y: 50,
    depthOffset: 0.16,
    size: "wide",
    tiltDir: 1,
    w: 1080,
    h: 810,
  },
  {
    id: "hall-sky",
    src: "/images/atelier/store-wide.webp",
    alt: "Ruang utama galeri Lunar Eyewear dengan neon bulan sabit",
    title: "Ruang Kurasi",
    sub: "Seluruh Indonesia & Dunia",
    href: "/#atelier",
    x: 30,
    y: 50,
    depthOffset: 0.28,
    size: "wide",
    tiltDir: -1,
    w: 1200,
    h: 900,
  },
  {
    id: "amanda-look-sky",
    src: "/images/gallery/amanda-maroon-portrait.webp",
    alt: "Lookbook Amanda mengenakan frame optik gelap Lunar Eyewear",
    title: "Everyday Looks",
    sub: "Lookbook koleksi terbaru",
    href: "/katalog",
    x: -24,
    y: 77,
    depthOffset: 0.4,
    size: "square",
    tiltDir: 1,
    w: 720,
    h: 900,
  },
  {
    id: "wall-sky",
    src: "/images/atelier/store-neon.webp",
    alt: "Dinding signature neon Lunar Eyewear bernuansa biru langit",
    title: "Lunar Atelier",
    sub: "Ruang periksa & lab faset",
    href: "/#atelier",
    x: 24,
    y: 76,
    depthOffset: 0.5,
    size: "wide",
    tiltDir: -1,
    w: 1080,
    h: 810,
  },
];

export default function SkyGallery() {
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    let inView = false;
    let smoothProgress = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothMx = 0;
    let smoothMy = 0;
    let initialized = false;

    const getTargetProgress = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const totalScroll = Math.max(1, section.offsetHeight - vh);
      return Math.max(0, Math.min(1, -rect.top / totalScroll));
    };

    const renderFrame = () => {
      const target = getTargetProgress();
      if (!initialized) {
        smoothProgress = target;
        initialized = true;
      } else {
        smoothProgress += (target - smoothProgress) * 0.085;
      }
      smoothMx += (mouseX - smoothMx) * 0.06;
      smoothMy += (mouseY - smoothMy) * 0.06;

      const isMobile = window.innerWidth < 768;

      for (let i = 0; i < SKY_CARDS.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const c = SKY_CARDS[i];

        const start = c.depthOffset * 0.58;
        const end = Math.min(1, start + 0.5);
        const local = Math.max(0, Math.min(1, (smoothProgress - start) / (end - start)));
        const eased = 1 - Math.pow(1 - local, 4);

        const z = -680 + eased * 780;
        const scale = isMobile ? 0.58 + eased * 0.36 : 0.52 + eased * 0.5;
        const spreadX = isMobile ? c.x * 0.42 : c.x;
        const spreadMul = 0.68 + eased * 0.34;
        const parallaxX = isMobile ? 0 : smoothMx * (c.featured ? 14 : 24);
        const parallaxY = isMobile ? 0 : smoothMy * (c.featured ? 10 : 16);
        const tx = spreadX * spreadMul;
        const ty = (1 - eased) * 34 + parallaxY;

        const rotY = isMobile ? 0 : c.tiltDir * (1 - eased) * 16 + smoothMx * 6;
        const rotX = isMobile ? 0 : (1 - eased) * 6 - smoothMy * 5;

        const fadeIn = Math.min(1, Math.pow(local, 0.7) * 1.9);
        const fadeOut = local > 0.94 ? Math.max(0.55, 1 - (local - 0.94) * 5) : 1;
        const opacity = c.featured ? Math.max(0.4, fadeIn * fadeOut) : fadeIn * fadeOut;

        el.style.transform = `translate(-50%, -50%) translate3d(calc(${tx.toFixed(2)}vw + ${parallaxX.toFixed(1)}px), ${ty.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(eased * 100) + (c.featured ? 20 : 0));
        el.style.pointerEvents = local > 0.2 ? "auto" : "none";
      }

      const settled =
        Math.abs(target - smoothProgress) < 0.001 &&
        Math.abs(mouseX - smoothMx) < 0.002 &&
        Math.abs(mouseY - smoothMy) < 0.002;

      if (inView && !settled && !document.hidden) {
        raf = requestAnimationFrame(renderFrame);
      } else {
        raf = 0;
      }
    };

    const kick = () => {
      if (!raf && inView && !document.hidden) {
        raf = requestAnimationFrame(renderFrame);
      }
    };

    // Draw initial state once cleanly
    renderFrame();

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) kick();
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );
    io.observe(section);

    const onPointerMove = (e: PointerEvent) => {
      if (!inView || window.innerWidth < 768) return;
      mouseX = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      mouseY = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      kick();
    };

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="sky-gallery"
      className="sky-gallery-track"
      aria-label={
        language === "id"
          ? "Galeri Ruang & Model Lunar Eyewear"
          : "Lunar Eyewear Space & Model Gallery"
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
              ? "Scroll perlahan dan gerakkan kursor untuk menjelajahi ruang kurasi dan model Lunar Eyewear."
              : "Scroll gently and move your cursor to explore Lunar Eyewear spaces and looks."}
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
                <img
                  src={card.src}
                  alt={card.alt}
                  width={card.w}
                  height={card.h}
                  loading="lazy"
                  decoding="async"
                />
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

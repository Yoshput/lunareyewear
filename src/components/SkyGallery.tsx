import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/context";
import PhotoRail from "./PhotoRail";

import { cards, galleryPreview, preview, concepts } from "./skyPhotos";
import MuseumGallery from "./MuseumGallery";
import "./exhibition.css";
import MovingGallery from "./MovingGallery";
import "./moving-gallery.css";

export default function SkyGallery() {
  const { language } = useLanguage();
  const en = language === "en";
  const section = useRef<HTMLElement>(null);
  const [mode, setMode] = useState(galleryPreview ? preview : 1);
  const mosaic = mode === 5;
  const showPicker =
    galleryPreview ||
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const focusGallery = useRef(galleryPreview);
  const description = en
    ? [
        "Choose a moon phase to discover a different side of Lunar.",
        "Explore Lunar in motion. Swipe to change the view.",
        "Choose a photo to see it in focus.",
        "Explore one detail at a time.",
        "Scroll to explore Lunar Eyewear spaces and looks.",
      ]
    : [
        "Pilih fase bulan untuk melihat sisi lain Lunar.",
        "Ikuti perjalanan di Lunar atau geser untuk memilih foto.",
        "Pilih foto untuk melihatnya lebih dekat.",
        "Jelajahi setiap detail, satu per satu.",
        "Gulir untuk menjelajahi ruang kurasi dan gaya Lunar Eyewear.",
      ];
  function select(next: number) {
    const url = new URL(location.href);
    url.searchParams.set("gallery", String(next));
    history.replaceState(history.state, "", url);
    focusGallery.current = true;
    setMode(next);
  }

  useEffect(() => {
    if (!focusGallery.current) return;
    const id = requestAnimationFrame(() =>
      section.current?.scrollIntoView({ behavior: "instant" }),
    );
    return () => cancelAnimationFrame(id);
  }, [mode]);

  useEffect(() => {
    const el = section.current;
    if (mode === 6 || !el || el.closest('[data-motion-paused="true"]')) return;
    let disposed = false;
    let clear: (() => void) | undefined;
    async function animate(gallery: HTMLElement) {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      clear = () => media.revert();
      if (!mosaic) {
        media.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.from(gallery.querySelector(".lunar-flow"), {
            y: 56,
            opacity: 0.42,
            rotationX: -10,
            transformPerspective: 1100,
            ease: "power1.out",
            scrollTrigger: {
              trigger: gallery,
              start: "top 90%",
              end: "top 35%",
              scrub: 0.3,
            },
          });
        });
        return;
      }
      media.add(
        "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)",
        () => {
          const slides = gallery.querySelectorAll<HTMLElement>(".photo-slide");
          const [portrait, ...wings] = slides;
          const timeline = gsap.timeline({
            defaults: { ease: "sine.inOut" },
            scrollTrigger: {
              trigger: gallery,
              start: "top 70%",
              end: "bottom bottom",
              scrub: 0.42,
              invalidateOnRefresh: true,
            },
          });
          timeline.fromTo(
            gallery.querySelector(".sky-orbit"),
            { rotation: -19, scale: 0.85 },
            { rotation: 12, scale: 1, duration: 1 },
            0,
          );
          timeline.fromTo(
            portrait,
            { scale: 0.71, rotationY: -22, yPercent: 6, opacity: 0.55 },
            { scale: 1, rotationY: 0, yPercent: 0, opacity: 1, duration: 0.54 },
            0,
          );
          wings.forEach((slide, i) => {
            const dir = i % 2 ? 1 : -1;
            const up = i < 2 ? -1 : 1;
            timeline
              .fromTo(
                slide,
                {
                  scale: 0.58,
                  xPercent: dir * 24,
                  rotationY: -dir * 54,
                  rotationZ: dir * 6,
                  opacity: 0.12,
                },
                {
                  scale: 1,
                  xPercent: 0,
                  rotationY: 0,
                  rotationZ: 0,
                  opacity: 1,
                  duration: 0.43,
                },
                0.08 + i * 0.065,
              )
              .to(
                slide,
                {
                  scale: 0.86,
                  xPercent: dir * 9,
                  yPercent: up * 3,
                  rotationY: -dir * 24,
                  rotationZ: dir * 2,
                  duration: 0.32,
                },
                0.68,
              );
          });
          timeline.to(
            portrait,
            { scale: 1.04, rotationY: 6, duration: 0.32 },
            0.68,
          );
          const rail = gallery.querySelector<HTMLElement>(".photo-rail")!;
          const tilt = gsap.quickTo(rail, "rotationY", {
            duration: 0.65,
            ease: "power3.out",
          });
          const lift = gsap.quickTo(rail, "rotationX", {
            duration: 0.65,
            ease: "power3.out",
          });
          const move = (e: PointerEvent) => {
            tilt((e.clientX / innerWidth - 0.5) * 10);
            lift((0.5 - e.clientY / innerHeight) * 7);
          };
          const reset = () => {
            tilt(0);
            lift(0);
          };
          gallery.addEventListener("pointermove", move);
          gallery.addEventListener("pointerleave", reset);
          return () => {
            gallery.removeEventListener("pointermove", move);
            gallery.removeEventListener("pointerleave", reset);
          };
        },
      );
      media.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.from(gallery.querySelector(".sky-stage"), {
            y: 46,
            rotationX: -13,
            transformPerspective: 950,
            opacity: 0.55,
            duration: 0.95,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: gallery, start: "top 74%", once: true },
          });
        },
      );
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void animate(el).catch(() => clear?.());
      },
      { rootMargin: "220px" },
    );
    observer.observe(el);
    return () => {
      disposed = true;
      observer.disconnect();
      clear?.();
    };
  }, [mode, mosaic]);

  return (
    <section
      ref={section}
      id="sky-gallery"
      className={mosaic ? "sky-gallery-track" : "sky-gallery-track sky-moving"}
      data-gallery={mode}
      aria-labelledby="sky-title"
    >
      <div className={mosaic ? "sky-gallery-sticky" : "sky-live"}>
        <div className="sky-heading">
          <h2 id="sky-title">
            {en
              ? "A new perspective, brought closer."
              : "Perspektif baru, terasa nyata."}
          </h2>
          {showPicker ? (
            <div
              className="gallery-picker"
              role="group"
              aria-label={en ? "Gallery concepts" : "Konsep galeri"}
            >
              {concepts.map((name, i) => (
                <button
                  key={name}
                  aria-pressed={mode === i + 1}
                  onClick={() => select(i + 1)}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : (
            <p>{description[mode - 1]}</p>
          )}
        </div>
        {mode === 6 ? (
          <MuseumGallery en={en} />
        ) : !mosaic ? (
          <MovingGallery key={mode} mode={mode} />
        ) : (
          <div className="sky-composition">
            <div className="sky-orbit" aria-hidden="true" />
            <PhotoRail
              autoplay
              className="sky-stage"
              label={en ? "Lunar gallery" : "Galeri Lunar"}
            >
              {cards.map((card) => {
                const [title, sub, alt] = card[language];
                return (
                  <a key={card.src} href={card.href} className="sky-card">
                    <picture>
                      {card.portrait && (
                        <source
                          media="(max-width: 1023px)"
                          srcSet={`/images/gallery/${card.portrait}.webp`}
                          width={
                            card.portrait.startsWith("amanda-") ? 720 : 640
                          }
                          height={
                            card.portrait.startsWith("amanda-") ? 900 : 854
                          }
                        />
                      )}
                      <img
                        src={`/images/${card.src}.webp`}
                        alt={alt}
                        width={card.w}
                        height={card.h}
                        loading="lazy"
                        decoding="async"
                      />
                      {card === cards[0] && (
                        <img
                          className="mosaic-alternate"
                          src="/images/lookbook/amanda-01.webp"
                          alt=""
                          width="720"
                          height="900"
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </picture>
                    <div className="sky-card-meta">
                      <div>
                        <strong>{title}</strong>
                        <span>{sub}</span>
                      </div>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </div>
                  </a>
                );
              })}
            </PhotoRail>
          </div>
        )}
      </div>
    </section>
  );
}

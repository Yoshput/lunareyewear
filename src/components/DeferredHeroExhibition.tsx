import { lazy, Suspense, useEffect, useState } from "react";
import { useLanguage } from "../i18n/context";

const LazyHeroExhibition = lazy(() => import("./HeroExhibition"));

export default function DeferredHeroExhibition() {
  const { language } = useLanguage();
  const [mount3d, setMount3d] = useState(false);

  useEffect(() => {
    let activated = false;
    let timer = 0;

    const activate = () => {
      if (activated) return;
      activated = true;
      cleanup();
      setMount3d(true);
    };

    const events = [
      "pointerdown",
      "pointermove",
      "touchstart",
      "scroll",
      "wheel",
      "keydown",
    ] as const;

    const cleanup = () => {
      events.forEach((ev) => window.removeEventListener(ev, activate));
      if (timer) window.clearTimeout(timer);
    };

    events.forEach((ev) =>
      window.addEventListener(ev, activate, { passive: true, once: true }),
    );

    const isMobile = (window.innerWidth || 1200) < 768;
    const delayMs = isMobile ? 5500 : 4200;
    timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        (
          window as Window & {
            requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
          }
        ).requestIdleCallback(activate, { timeout: 1500 });
      } else {
        activate();
      }
    }, delayMs);

    return cleanup;
  }, []);

  if (mount3d) {
    return (
      <Suspense fallback={<HeroPoster language={language} />}>
        <LazyHeroExhibition />
      </Suspense>
    );
  }

  return <HeroPoster language={language} />;
}

function HeroPoster({ language }: { language: "id" | "en" }) {
  return (
    <div
      className="hero-exhibition hero-poster-stage"
      role="region"
      aria-label={
        language === "id"
          ? "Pratinjau 3D koleksi frame Lunar Eyewear"
          : "3D preview of Lunar Eyewear frame collection"
      }
    >
      <img
        src="/images/hero-exhibition-poster.webp"
        alt={
          language === "id"
            ? "Koleksi kacamata 3D Lunar Eyewear melayang"
            : "Floating 3D Lunar Eyewear frame collection"
        }
        width="930"
        height="265"
        decoding="async"
        fetchPriority="high"
        className="hero-poster-img"
      />
    </div>
  );
}

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import HeroWords from "../experience/HeroWords";
import { useLanguage } from "../i18n/context";

const LazyHeroExhibition = lazy(() =>
  import("./HeroExhibition").catch(() => ({ default: Unavailable })),
);

function Unavailable({ onUnavailable }: { onUnavailable: () => void }) {
  useEffect(onUnavailable, [onUnavailable]);
  return <></>;
}

export default function DeferredHeroExhibition({ words }: { words: string[] }) {
  const { language } = useLanguage();
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<
    "poster" | "loading" | "ready" | "unavailable"
  >("poster");
  const ready = useCallback(() => setPhase("ready"), []);
  const unavailable = useCallback(() => setPhase("unavailable"), []);

  useEffect(() => {
    const el = stage.current;
    if (!el || phase !== "poster") return;
    let frame = 0;
    let idle = 0;
    let visible = false;
    const activate = () => setPhase("loading");
    const cancel = () => {
      cancelAnimationFrame(frame);
      if (idle) window.cancelIdleCallback(idle);
    };
    const schedule = () => {
      cancel();
      if (
        !visible ||
        document.hidden ||
        el.closest('[data-motion-paused="true"]')
      )
        return;
      // Start after the first paint without waiting on unrelated page assets.
      frame = requestAnimationFrame(() => {
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(activate, { timeout: 120 });
        } else activate();
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      cancel();
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [phase]);

  return (
    <div ref={stage} className="hero-layers" data-stage={phase}>
      <HeroWords words={words} paused={phase === "loading"} />
      {(phase === "loading" || phase === "ready") && (
        <Suspense fallback={null}>
          <LazyHeroExhibition
            onFirstFrame={ready}
            onUnavailable={unavailable}
          />
        </Suspense>
      )}
      <HeroPoster language={language} />
    </div>
  );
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
        loading="lazy"
        decoding="async"
        fetchPriority="high"
        className="hero-poster-img"
      />
    </div>
  );
}

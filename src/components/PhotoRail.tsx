import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "../i18n/context";

type Props = {
  children: ReactNode;
  className: string;
  label: string;
  autoplay?: boolean;
};

export default function PhotoRail({
  children,
  className,
  label,
  autoplay = false,
}: Props) {
  const { language } = useLanguage();
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const total = Children.count(children);
  const number = (n: number) => String(n).padStart(2, "0");
  const en = language === "en";

  useEffect(() => {
    const el = rail.current;
    if (
      !autoplay ||
      !el ||
      el.closest('[data-motion-paused="true"]') ||
      total < 2
    )
      return;
    const touch = matchMedia("(max-width: 1023px)");
    let direction = 1,
      timer = 0,
      visible = false;
    const stop = () => window.clearTimeout(timer);
    function schedule() {
      stop();
      if (!el || !visible || !touch.matches || document.hidden) return;
      timer = window.setTimeout(() => {
        const range = el.scrollWidth - el.clientWidth;
        if (range <= 0) return;
        const i = Math.round((el.scrollLeft * (total - 1)) / range);
        if (i === 0) direction = 1;
        if (i === total - 1) direction = -1;
        el.scrollTo({
          left: (range * (i + direction)) / (total - 1),
          behavior: "smooth",
        });
        schedule();
      }, 2700);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", schedule);
    touch.addEventListener("change", schedule);
    el.addEventListener("scroll", schedule, { passive: true });
    el.addEventListener("pointerdown", stop);
    window.addEventListener("pointerup", schedule);
    window.addEventListener("pointercancel", schedule);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      touch.removeEventListener("change", schedule);
      el.removeEventListener("scroll", schedule);
      el.removeEventListener("pointerdown", stop);
      window.removeEventListener("pointerup", schedule);
      window.removeEventListener("pointercancel", schedule);
    };
  }, [autoplay, total]);

  // All slides have the same width. Symmetric end padding centers the first
  // and last slides, so progress stays correct after orientation changes.
  function goTo(next: number) {
    const el = rail.current;
    if (!el) return;
    el.scrollTo({
      left: ((el.scrollWidth - el.clientWidth) * next) / (total - 1),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div className={className} role="group" aria-label={label}>
      <div
        className="photo-rail"
        ref={rail}
        onScroll={({ currentTarget: el }) => {
          const range = el.scrollWidth - el.clientWidth;
          if (range > 0) {
            const progress = Math.max(0, Math.min(1, el.scrollLeft / range));
            setIndex(Math.round(progress * (total - 1)));
          }
        }}
      >
        {Children.map(children, (child, i) => (
          <div className="photo-slide" data-active={index === i}>
            {child}
          </div>
        ))}
      </div>
      <div className="photo-controls">
        <button
          type="button"
          disabled={!index}
          onClick={() => goTo(index - 1)}
          aria-label={en ? "Previous photo" : "Foto sebelumnya"}
        >
          <ArrowLeft size={19} />
        </button>
        <span aria-live="polite" aria-atomic="true">
          {number(index + 1)} / {number(total)}
        </span>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => goTo(index + 1)}
          aria-label={en ? "Next photo" : "Foto berikutnya"}
        >
          <ArrowRight size={19} />
        </button>
      </div>
    </div>
  );
}

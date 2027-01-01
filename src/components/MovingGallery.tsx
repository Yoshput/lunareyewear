import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Modal } from "./Dialogs";
import { useLanguage } from "../i18n/context";
import { cards as classicCards, orbitCards } from "./skyPhotos";

const phases = {
  id: [
    "Bulan baru",
    "Sabit awal",
    "Perbani awal",
    "Cembung awal",
    "Purnama",
    "Cembung akhir",
    "Perbani akhir",
    "Sabit akhir",
  ],
  en: [
    "New moon",
    "Waxing crescent",
    "First quarter",
    "Waxing gibbous",
    "Full moon",
    "Waning gibbous",
    "Last quarter",
    "Waning crescent",
  ],
};
function Phase({ n }: { n: number }) {
  // A semicircle and the projected terminator outline the illuminated area.
  const phase = Math.min(n, 8 - n);
  return (
    <svg aria-hidden="true" viewBox="0 0 44 44" width="42" height="42">
      <circle
        cx="22"
        cy="22"
        r="20"
        fill={n === 4 ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {phase > 0 && phase < 4 && (
        <path
          transform={n > 4 ? "translate(44 0) scale(-1 1)" : undefined}
          d={
            "M22 2 A20 20 0 0 1 22 42 " +
            (phase === 2
              ? "V2"
              : "A13 20 0 0 " + (phase === 1 ? "0" : "1") + " 22 2")
          }
          fill="currentColor"
        />
      )}
    </svg>
  );
}

function MoonShadow({ phase }: { phase: number }) {
  const shape = Math.min(phase, 8 - phase);
  if (shape === 4) return null;
  // The outer edges extend beyond the disc so only the terminator is softened.
  const boundary =
    shape === 2
      ? "V100"
      : "A32.5 50 0 0 " + (shape === 1 ? "1" : "0") + " 50 100";
  return (
    <svg className="moon-shadow" viewBox="0 0 100 100" aria-hidden="true">
      <path
        transform={phase > 4 ? "translate(100 0) scale(-1 1)" : undefined}
        d={
          shape === 0
            ? "M-12 -12 H112 V112 H-12 Z"
            : "M50 0 " + boundary + " V112 H-12 V-12 H50 Z"
        }
      />
    </svg>
  );
}

function Portrait({ card }: { card: (typeof orbitCards)[number] }) {
  const { portrait } = card;
  const vertical = portrait.includes("amanda-") || portrait === "atelier/lunar-crew";
  const { language } = useLanguage();
  return (
    <img
      src={`/images/${portrait.includes("/") ? portrait : "gallery/" + portrait}.webp`}
      width={vertical ? 720 : portrait.startsWith("atelier/") ? 1080 : 640}
      height={vertical ? 900 : portrait.startsWith("atelier/") ? 810 : 854}
      loading="lazy"
      decoding="async"
      draggable={false}
      alt={card[language][0]}
    />
  );
}

export default function MovingGallery({ mode }: { mode: number }) {
  const { language } = useLanguage();
  const en = language === "en";
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const navigate = useRef<(step: number) => void>(() => {});
  const jumpTo = useRef<(phase: number) => void>(() => {});
  const orbit = mode === 1;
  const start = orbit ? 4 : 0;
  const [index, setIndex] = useState(start);
  const [opened, setOpened] = useState<number | null>(null);
  const holdingPhoto = useRef(false);
  const strip = mode <= 2 || mode === 7;
  const cards = orbit ? orbitCards : classicCards;
  const total = cards.length;
  const sequence = Array.from({ length: 3 * total }, (_, i) => i % total);
  const [name, detail] = cards[index][language];

  useEffect(() => {
    const wrap = (n: number) => ((n % total) + total) % total;
    const gallery = root.current;
    const track = rail.current;
    if (!gallery) return;
    const paused = !!gallery.closest('[data-motion-paused="true"]');
    const gentle = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const film = mode === 2;
    const items = track ? (Array.from(track.children) as HTMLElement[]) : [];
    let visible = false,
      holding = false,
      focus = false,
      frame = 0,
      timer = 0;
    let current = start,
      step = 0,
      last = 0,
      position = total;
    let next = 0,
      resume = 0,
      tween: { from: number; to: number; start: number } | undefined;
    const interval = gentle ? 3500 : 2900;

    function select(n: number) {
      if (current === n) return;
      current = n;
      setIndex(n);
    }
    let settle = 0;
    function paint() {
      if (!track || !step) return;
      const center = track.scrollLeft / step;
      select(wrap(Math.round(center)));
      if (!tween && !holding && !film && performance.now() < resume) {
        clearTimeout(settle);
        if (Math.abs(center - Math.round(center)) * step > 1)
          settle = window.setTimeout(() => move(0, true), 135);
      }
      items.forEach((item, i) => {
        const distance = i - center;
        if (Math.abs(distance) > 3.6) return;
        const depth = Math.min(1, Math.abs(distance) * 0.75);
        const turn = Math.max(-1, Math.min(1, distance));
        const angle = gentle ? 15 : 26;
        item.style.transform = film
          ? `translateY(${Math.sin(distance * 1.55) * 5}%) rotate(${Math.sin(distance * 1.55) * 2.3}deg)`
          : `perspective(1100px) translateY(${depth * 4}%) rotateY(${-turn * angle}deg) scale(${1 - depth * 0.16})`;
        item.style.opacity = String(film ? 1 : 1 - depth * 0.24);
      });
    }
    function measure() {
      if (!track) return;
      const first = items[0],
        lastItem = items[items.length - 1];
      step = (lastItem.offsetLeft - first.offsetLeft) / (items.length - 1);
      if (!step) return;
      position = total + current;
      track.scrollLeft = position * step;
      tween = undefined;
      paint();
    }
    function move(delta: number, manual = false) {
      clearTimeout(settle);
      const now = performance.now();
      if (track && step) {
        // Reset inside the middle copy before the user can reach either end.
        let from = track.scrollLeft / step;
        if (!tween && (from < total - 1 || from >= total * 2)) {
          from = total + wrap(from);
          track.scrollLeft = from * step;
        }
        const to = Math.round(tween?.to ?? from) + delta;
        tween = {
          from,
          to: Math.min(total * 3 - 1, Math.max(0, to)),
          start: now,
        };
      } else select(wrap(current + delta));
      next = now + interval + (manual ? 1700 : 0);
      if (manual) resume = now + 1800;
      if (manual) sync();
    }
    navigate.current = (delta) => move(delta, true);
    jumpTo.current = (phase) => {
      tween = undefined;
      const delta = wrap(phase - current + total / 2) - total / 2;
      move(delta, true);
    };
    // During a hold the browser can sleep. Only the film strip and transitions
    // need a frame loop, and native scrolling has its own scroll event.
    function schedule() {
      if (!visible || document.hidden || holding || focus) return;
      if (tween || (film && !paused && performance.now() >= resume)) {
        frame = requestAnimationFrame(tick);
      } else if (!paused) {
        const delay = (film ? resume : next) - performance.now();
        timer = window.setTimeout(
          () => {
            frame = requestAnimationFrame(tick);
          },
          Math.max(0, delay),
        );
      }
    }
    function tick(now: number) {
      frame = 0;
      const dt = Math.max(0, Math.min(42, now - last));
      last = now;
      if (holdingPhoto.current) next = now + interval;
      if (!paused && !film && now >= next && !tween) move(1);
      if (track && step) {
        if (tween) {
          const t = Math.min(
            1,
            Math.max(0, (now - tween.start) / (gentle ? 1050 : 820)),
          );
          position =
            tween.from +
            (tween.to - tween.from) * (0.5 - 0.5 * Math.cos(t * Math.PI));
          if (t === 1) tween = undefined;
        } else if (film && !paused && now >= resume) {
          position += dt / (gentle ? 6000 : 4100);
        } else position = track.scrollLeft / step;
        if (
          !tween &&
          now >= resume &&
          (position >= total * 2 || position < total - 1)
        )
          position = total + wrap(position);
        if (Math.abs(track.scrollLeft - position * step) > 0.45)
          track.scrollLeft = position * step;
      }
      schedule();
    }
    function stop() {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function sync() {
      stop();
      last = performance.now();
      schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) next = performance.now() + 1400;
      sync();
    });
    observer.observe(gallery);
    const resize = new ResizeObserver(measure);
    if (track) resize.observe(track);
    measure();
    function manualScroll() {
      clearTimeout(settle);
      tween = undefined;
      resume = performance.now() + 2000;
      next = performance.now() + interval + 1200;
    }
    let startX = 0;
    let moved = false;
    function down(e: PointerEvent) {
      startX = e.clientX;
      moved = false;
      if (track && !(e.target instanceof Node && track.contains(e.target)))
        return;
      holding = true;
      manualScroll();
      stop();
    }
    function drag(e: PointerEvent) {
      if (!holding || !track || e.pointerType !== "mouse") return;
      if (!moved && Math.abs(e.clientX - startX) < 6) return;
      moved = true;
      track.scrollLeft += startX - e.clientX;
      startX = e.clientX;
    }
    function preventDragClick(e: MouseEvent) {
      if (moved && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    function release(e: PointerEvent) {
      if (!holding) return;
      holding = false;
      const distance = startX - e.clientX;
      if (!track && Math.abs(distance) > 45 && e.type === "pointerup") {
        moved = true;
        move(Math.sign(distance), true);
      }
      if (track && moved && !film) move(0, true);
      sync();
    }
    function keyFocus(e: FocusEvent) {
      focus =
        e.target instanceof HTMLElement &&
        e.target.matches(":focus-visible") &&
        !!track?.contains(e.target);
      sync();
    }
    function blur() {
      focus = false;
      sync();
    }
    function wheel(e: WheelEvent) {
      if (e.deltaX) {
        manualScroll();
        sync();
      }
    }
    gallery.addEventListener("pointerdown", down);
    gallery.addEventListener("click", preventDragClick, true);
    window.addEventListener("pointermove", drag, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    gallery.addEventListener("focusin", keyFocus);
    gallery.addEventListener("focusout", blur);
    track?.addEventListener("wheel", wheel, { passive: true });
    track?.addEventListener("scroll", paint, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop();
      clearTimeout(settle);
      observer.disconnect();
      resize.disconnect();
      gallery.removeEventListener("pointerdown", down);
      gallery.removeEventListener("click", preventDragClick, true);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      gallery.removeEventListener("focusin", keyFocus);
      gallery.removeEventListener("focusout", blur);
      track?.removeEventListener("wheel", wheel);
      track?.removeEventListener("scroll", paint);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [mode, total, start]);

  return (
    <div
      ref={root}
      className="lunar-flow"
      role="group"
      aria-label={en ? "Lunar gallery" : "Galeri Lunar"}
    >
      {strip ? (
        <div className="flow-scene">
          <div className="sky-orbit" aria-hidden="true" />
          <div className="flow-rail" ref={rail}>
            {sequence.map((n, i) => (
              <div
                key={i}
                className="flow-slide"
                aria-hidden={i < total || i >= total * 2}
              >
                {orbit ? (
                  <button
                    type="button"
                    className="flow-photo"
                    data-phase={n}
                    aria-label={
                      (en ? "View full photo: " : "Lihat foto utuh: ") +
                      cards[n][language][0]
                    }
                    tabIndex={i >= total && i < total * 2 ? 0 : -1}
                    onClick={() => {
                      holdingPhoto.current = true;
                      setOpened(n);
                    }}
                  >
                    <Portrait card={cards[n]} />
                    <MoonShadow phase={n} />
                  </button>
                ) : (
                  <a
                    href={cards[n].href}
                    tabIndex={i >= total && i < total * 2 ? 0 : -1}
                    draggable={false}
                    className="flow-photo"
                  >
                    <Portrait card={cards[n]} />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : mode === 3 ? (
        <div className="flow-focus">
          <div className="focus-picture">
            {cards.map((card, i) => (
              <a
                key={i}
                href={card.href}
                aria-hidden={index !== i}
                tabIndex={i === index ? 0 : -1}
                data-current={i === index}
              >
                <Portrait card={card} />
              </a>
            ))}
          </div>
          <div className="focus-list">
            {cards.map((card, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={i === index}
                onClick={() => navigate.current(i - index)}
              >
                <span>0{i + 1}</span>
                {card[language][0]}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flow-panels">
          {cards.map((card, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={i === index}
              aria-label={card[language][0]}
              onClick={() => navigate.current(i - index)}
            >
              <Portrait card={card} />
              <span>0{i + 1}</span>
            </button>
          ))}
        </div>
      )}
      {orbit && (
        <div
          className="phase-picker"
          role="group"
          aria-label={en ? "Moon phases" : "Fase bulan"}
        >
          {phases[language].map((title, n) => (
            <button
              type="button"
              key={title}
              aria-pressed={n === index}
              onClick={() => jumpTo.current(n)}
            >
              <Phase n={n} />
              <span>{title}</span>
            </button>
          ))}
        </div>
      )}
      {opened !== null && (
        <Modal
          title={cards[opened][language][0]}
          onClose={() => {
            holdingPhoto.current = false;
            setOpened(null);
          }}
        >
          <div className="orbit-original">
            <Portrait card={cards[opened]} />
          </div>
        </Modal>
      )}
      <div className="flow-controls">
        <button
          type="button"
          onClick={() => navigate.current(-1)}
          aria-label={en ? "Previous photo" : "Foto sebelumnya"}
        >
          <ArrowLeft size={18} />
        </button>
        <a href={cards[index].href}>
          <strong>
            {name}
            <ArrowUpRight size={15} />
          </strong>
          <span>
            0{index + 1} / 0{total} · {detail}
          </span>
        </a>
        <button
          type="button"
          onClick={() => navigate.current(1)}
          aria-label={en ? "Next photo" : "Foto berikutnya"}
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

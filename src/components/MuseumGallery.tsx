import { useEffect, useRef, useState } from "react";
import { Modal } from "./Dialogs";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const exhibits = [
  ["atelier/store-wide", "Ruang utama", "Main gallery"],
  ["atelier/store-island", "Cermin bulan", "Crescent mirror"],
  ["lookbook/amanda-01", "Gaya Amanda", "Amanda's look"],
  ["lookbook/amanda-05", "Bingkai pilihan", "Selected frames"],
  ["atelier/display-flatlay", "Koleksi optik", "Optical collection"],
  ["atelier/display-sunglasses", "Kacamata hitam", "Sunglasses"],
  ["atelier/lunar-crew", "Tim Lunar", "Lunar Crew"],
  ["lookbook/amanda-02", "Wajah Lunar", "Face of Lunar"],
];

// Each pair shares one bay. The walls meet the ceiling at -470 and the floor at 400.
const mounts = [
  "wall",
  "plinth",
  "suspended",
  "wall",
  "plinth",
  "wall",
  "wall",
  "suspended",
] as const;
const spacing = 990;
const firstBay = 900;

function Print({ src, alt = "" }: { src: string; alt?: string }) {
  return (
    <picture>
      <source
        media="(max-width: 800px), (pointer: coarse)"
        srcSet={`/images/museum/${src.split("/")[1]}.webp`}
      />
      <img src={`/images/${src}.webp`} alt={alt} decoding="async" />
    </picture>
  );
}

function Exhibit({
  index,
  en,
  open,
}: {
  index: number;
  en: boolean;
  open: () => void;
}) {
  const [src, id, title] = exhibits[index];
  const side = index % 2 ? 1 : -1;
  const bay = Math.floor(index / 2);
  const mount = mounts[index];
  const angle = mount === "wall" ? 58 : mount === "plinth" ? 43 : 50;
  const x = mount === "wall" ? 391 : mount === "plinth" ? 340 : 371;
  return (
    <div
      className={`museum-bay ${mount}${bay % 2 ? " tall" : ""}`}
      style={{
        transform: `translate3d(${side * x}px,0,${-firstBay - bay * spacing}px) rotateY(${-side * angle}deg)`,
      }}
    >
      <div className="museum-contact" aria-hidden="true" />
      {mount === "wall" ? (
        <div className="museum-partition" aria-hidden="true">
          <i />
        </div>
      ) : (
        <div className="museum-mount" aria-hidden="true">
          <i />
          <i />
          {mount === "plinth" && (
            <div className="museum-base">
              <span />
            </div>
          )}
        </div>
      )}
      <div
        className="museum-light"
        aria-hidden="true"
        style={{
          transform: `translateZ(${mount === "suspended" ? 196 : 158}px) rotateY(${side * angle}deg) scaleX(${-side})`,
        }}
      >
        <span className="museum-socket" />
        <i />
      </div>
      <button
        className="museum-art"
        type="button"
        onClick={open}
        aria-label={en ? title : id}
      >
        <Print src={src} />
      </button>
      <div className="museum-label" aria-hidden="true">
        <span>0{index + 1}</span>
        {en ? title : id}
      </div>
    </div>
  );
}

export default function MuseumGallery({ en }: { en: boolean }) {
  const [zoom, setZoom] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const room = stage.current!;
    const track = room.closest("section")!;
    const pin = room.parentElement!;
    const world = room.querySelector<HTMLElement>(".museum-world")!;
    const progress = room.querySelector<HTMLElement>(".museum-progress")!;
    const bays = Array.from(world.querySelectorAll<HTMLElement>(".museum-bay"));
    const gate = room.querySelector<HTMLElement>(".museum-gate")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const handheld = matchMedia("(pointer: coarse), (max-width: 800px)");
    const hasTimeline =
      CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: contain");
    let visible = false,
      native = false,
      raf = 0,
      last = 0;
    let start = 0,
      travel = 1,
      left = 0,
      width = 1;
    let position = 0,
      target = 0,
      pan = 0,
      aim = 0,
      passed = -1,
      destination = 4200;

    // Only touch the DOM when crossing a display. Never leave an invisible photo focusable.
    function cull(distance: number) {
      const count = Math.max(
        0,
        Math.ceil((distance - firstBay - 730) / spacing),
      );
      if (count === passed) return;
      passed = count;
      gate.hidden = count > 0;
      bays.forEach((bay, i) => {
        bay.inert = Math.floor(i / 2) < count;
      });
    }

    function paint() {
      const distance = position * destination;
      const offset = reduced.matches
        ? 0
        : Math.sin(position * Math.PI * 4) * 12 + pan * 42;
      world.style.transform = `scale3d(var(--scale),var(--scale),var(--scale)) translate3d(${offset}px,0,${distance}px)`;
      progress.style.transform = `scaleX(${position})`;
      cull(distance);
    }

    // Time-based damping gives the wheel and mouse the same feel at 60 and 120 Hz.
    function draw(now: number) {
      raf = 0;
      const dt = last ? Math.min(80, now - last) : 16;
      last = now;
      position +=
        (target - position) * -Math.expm1(-dt / (handheld.matches ? 58 : 88));
      pan += (aim - pan) * -Math.expm1(-dt / 115);
      if (Math.abs(target - position) < 0.00005) position = target;
      if (Math.abs(aim - pan) < 0.001) pan = aim;
      paint();
      if (position !== target || pan !== aim) raf = requestAnimationFrame(draw);
      else last = 0;
    }
    function schedule() {
      if (
        visible &&
        !raf &&
        !native &&
        !document.hidden &&
        (position !== target || pan !== aim)
      )
        raf = requestAnimationFrame(draw);
    }
    function scroll() {
      if (!visible || document.hidden) return;
      target = Math.min(1, Math.max(0, (window.scrollY - start) / travel));
      // On supported phones the compositor owns camera movement, including inertial touch scroll.
      if (native) cull(target * destination);
      else if (reduced.matches) {
        position = target;
        paint();
      } else schedule();
    }
    // Only remeasure on entry or a layout change. Scroll reads the cached range.
    function measure() {
      cancelAnimationFrame(raf);
      last = raf = 0;
      const rect = room.getBoundingClientRect();
      left = rect.left;
      width = Math.max(1, rect.width);
      const scale = Math.min(width / 1100, Math.max(1, rect.height) / 930);
      // Stop before the last pair leaves the narrower field of view in portrait.
      const aspect = width / Math.max(1, rect.height);
      destination = 3700 + 500 * Math.min(1, Math.max(0, (aspect - 1) / 1.1));
      const head = parseFloat(getComputedStyle(pin).top) || 0;
      const bounds = track.getBoundingClientRect();
      start = window.scrollY + bounds.top - head;
      travel = Math.max(1, bounds.height - pin.offsetHeight);
      target = position = Math.min(
        1,
        Math.max(0, (window.scrollY - start) / travel),
      );
      aim = pan = 0;
      native = hasTimeline && handheld.matches && !reduced.matches;
      room.classList.toggle("museum-native", native);
      world.style.setProperty("--destination", destination + "px");
      room.style.perspective = scale * 1000 + "px";
      world.style.setProperty("--scale", String(scale));
      paint();
    }
    function look(e: PointerEvent) {
      if (
        native ||
        reduced.matches ||
        handheld.matches ||
        e.pointerType !== "mouse"
      )
        return;
      aim =
        e.type === "pointerleave" ? 0 : 1 - (2 * (e.clientX - left)) / width;
      schedule();
    }
    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        room.classList.toggle("in-view", visible);
        if (visible) measure();
        else {
          cancelAnimationFrame(raf);
          last = raf = 0;
        }
      },
      { rootMargin: "100px 0px" },
    );
    view.observe(room);
    const observer = new ResizeObserver(measure);
    observer.observe(room);
    observer.observe(track);
    measure();
    room.addEventListener("pointermove", look);
    room.addEventListener("pointerleave", look);
    window.addEventListener("scroll", scroll, { passive: true });
    reduced.addEventListener("change", measure);
    handheld.addEventListener("change", measure);
    document.addEventListener("visibilitychange", measure);
    return () => {
      cancelAnimationFrame(raf);
      room.removeEventListener("pointermove", look);
      room.removeEventListener("pointerleave", look);
      window.removeEventListener("scroll", scroll);
      reduced.removeEventListener("change", measure);
      handheld.removeEventListener("change", measure);
      document.removeEventListener("visibilitychange", measure);
      view.disconnect();
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={stage} className="museum-view">
      <div className="museum-world">
        <div className="museum-floor" />
        <div className="museum-floor ceiling" />
        {[-1, 1].map((side) => (
          <div
            key={side}
            className="museum-wall"
            style={{
              transform:
                "translate3d(" + side * 550 + "px,0,-1900px) rotateY(90deg)",
            }}
          />
        ))}
        <div className="museum-end">
          <Print src="atelier/store-neon" alt="Lunar Eyewear" />
        </div>
        {exhibits.map(([src], i) => (
          <Exhibit key={src} index={i} en={en} open={() => setZoom(i)} />
        ))}
        <div className="museum-gate" aria-hidden="true">
          <span>LUNAR</span>
        </div>
      </div>
      <div className="museum-caption">
        <ArrowDown size={16} />
        {en ? "Scroll to walk through" : "Gulir untuk menyusuri galeri"}
        <a href="#atelier">
          {en ? "See photos" : "Lihat foto"} <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="museum-progress" />
      {zoom !== null && (
        <Modal title={exhibits[zoom][en ? 2 : 1]} onClose={() => setZoom(null)}>
          <img
            className="store-lightbox-image"
            src={"/images/" + exhibits[zoom][0] + ".webp"}
            alt={exhibits[zoom][en ? 2 : 1]}
          />
          <div className="gallery-navigation">
            <button
              type="button"
              className="icon-button"
              aria-label={en ? "Previous photo" : "Foto sebelumnya"}
              onClick={() =>
                setZoom((zoom + exhibits.length - 1) % exhibits.length)
              }
            >
              <ChevronLeft size={20} />
            </button>
            <span>
              {zoom + 1} / {exhibits.length}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label={en ? "Next photo" : "Foto berikutnya"}
              onClick={() => setZoom((zoom + 1) % exhibits.length)}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

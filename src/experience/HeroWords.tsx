import { useEffect, useRef, useState } from "react";

const FALLBACK_WORDS = [
  "LUNAR EYEWEAR",
  "CERITA MATAMU",
  "STYLE TANPA BATAS",
  "INDONESIA & DUNIA",
  "RINGAN & MODERN",
];

type Phase = "typing" | "holding" | "deleting" | "pausing";

export default function HeroWords({
  words,
  paused = false,
}: {
  words: string[];
  paused?: boolean;
}) {
  const items = words.length ? words : FALLBACK_WORDS;
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(items[0].length);
  const [phase, setPhase] = useState<Phase>("holding");
  const [visible, setVisible] = useState(false);
  const word = items[index % items.length];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const preview = el.closest(".design-preview");
    let inView = false;
    const sync = () =>
      setVisible(
        inView &&
          !document.hidden &&
          !reduced.matches &&
          preview?.getAttribute("data-motion-paused") !== "true",
      );
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    const motion = new MutationObserver(sync);
    if (preview)
      motion.observe(preview, { attributeFilter: ["data-motion-paused"] });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!visible || paused) return;
    const timer = window.setTimeout(() => {
      if (phase === "holding") setPhase("deleting");
      if (phase === "deleting") {
        setCount(Math.max(0, count - 1));
        if (count <= 1) setPhase("pausing");
      }
      if (phase === "pausing") {
        setIndex((index + 1) % items.length);
        setCount(1);
        setPhase("typing");
      }
      if (phase === "typing") {
        setCount(count + 1);
        if (count + 1 >= word.length) setPhase("holding");
      }
    }, { holding: 2300, deleting: 60, pausing: 320, typing: 100 }[phase]);
    return () => window.clearTimeout(timer);
  }, [visible, paused, phase, count, index, items.length, word]);

  return (
    <div className="ghost-cycle" ref={root} aria-hidden="true">
      <span
        className="ghost-typewriter"
        style={{
          fontSize: `min(126px, ${Math.min(8.2, 139 / word.length)}cqw)`,
        }}
      >
        <span>{word.slice(0, count)}</span>
        <i
          className={phase === "holding" ? "ghost-caret blink" : "ghost-caret"}
        />
      </span>
    </div>
  );
}

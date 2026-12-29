import { useEffect, useState } from "react";
import { useContent } from "./content";

const FALLBACK_WORDS = [
  "LUNAR EYEWEAR",
  "LIHAT LEBIH JERNIH",
  "STYLE TANPA BATAS",
  "INDONESIA & DUNIA",
  "RINGAN & MODERN",
];

type Phase = "typing" | "holding" | "deleting" | "pausing";

export default function HeroWords() {
  const c = useContent();
  const words = c.words && c.words.length > 0 ? c.words : FALLBACK_WORDS;

  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [visibleTick, setVisibleTick] = useState(0);

  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden) setVisibleTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const isLab = location.pathname === "/design-lab";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isLab && reduced) {
      setCharCount(words[0].length);
      setPhase("holding");
      return;
    }

    const paused =
      document
        .querySelector(".design-preview")
        ?.getAttribute("data-motion-paused") === "true";
    if (paused) return;

    const currentWord = words[wordIndex % words.length];
    let delay = 80;

    if (phase === "typing") {
      delay = charCount >= currentWord.length ? 1500 : 85;
    } else if (phase === "holding") {
      delay = 1500;
    } else if (phase === "deleting") {
      delay = charCount <= 0 ? 380 : 45;
    } else if (phase === "pausing") {
      delay = 380;
    }

    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      if (
        document
          .querySelector(".design-preview")
          ?.getAttribute("data-motion-paused") === "true"
      ) {
        return;
      }

      if (phase === "typing") {
        if (charCount < currentWord.length) {
          setCharCount((n) => n + 1);
        } else {
          setPhase("holding");
        }
        return;
      }

      if (phase === "holding") {
        setPhase("deleting");
        return;
      }

      if (phase === "deleting") {
        if (charCount > 0) {
          setCharCount((n) => n - 1);
        } else {
          setPhase("pausing");
        }
        return;
      }

      if (phase === "pausing") {
        setWordIndex((i) => (i + 1) % words.length);
        setCharCount(1);
        setPhase("typing");
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, phase, wordIndex, words, visibleTick]);

  const currentWord = words[wordIndex % words.length];
  const visibleText = currentWord.slice(0, charCount);

  return (
    <div className="ghost-cycle" aria-hidden="true">
      <span className="ghost-typewriter">
        <span>{visibleText}</span>
        <i
          className={
            "ghost-caret" +
            (phase === "holding" || phase === "pausing" ? " blink" : "")
          }
        />
      </span>
    </div>
  );
}

import { useEffect } from "react";
export function useConceptMotion(concept: string, paused: boolean) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".design-preview");
    if (!root) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup = () => {};
    function setup() {
      cleanup();
      if (!root || paused || preference.matches) return;
      const running: Animation[] = [];
      const revealed = new WeakSet<Element>();
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting || revealed.has(entry.target)) continue;
            revealed.add(entry.target);
            running.push(
              entry.target.animate(
                [
                  { opacity: 0.35, transform: "translateY(22px)" },
                  { opacity: 1, transform: "translateY(0)" },
                ],
                {
                  duration: 750,
                  easing: "cubic-bezier(.2,.7,.2,1)",
                  fill: "none",
                },
              ),
            );
          }
        },
        { threshold: 0.08 },
      );
      root
        .querySelectorAll(
          ".section-heading,.story-copy,.care-intro,.store-heading,.store-gallery,.store-details",
        )
        .forEach((e) => observer.observe(e));
      const fine = matchMedia("(pointer:fine)");
      let frame = 0;
      const hero = root.querySelector<HTMLElement>("main > section");
      const image = hero?.querySelector<HTMLElement>(".eyewear-photo-viewer");
      const move = (e: PointerEvent) => {
        if (!hero || !image || !fine.matches) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const box = hero.getBoundingClientRect();
          image.style.setProperty(
            "--pointer-x",
            `${((e.clientX - box.left) / box.width - 0.5) * 16}px`,
          );
          image.style.setProperty(
            "--pointer-y",
            `${((e.clientY - box.top) / box.height - 0.5) * 10}px`,
          );
        });
      };
      const reset = () => {
        image?.style.setProperty("--pointer-x", "0px");
        image?.style.setProperty("--pointer-y", "0px");
      };
      hero?.addEventListener("pointermove", move);
      hero?.addEventListener("pointerleave", reset);
      cleanup = () => {
        observer.disconnect();
        running.forEach((a) => a.cancel());
        cancelAnimationFrame(frame);
        hero?.removeEventListener("pointermove", move);
        hero?.removeEventListener("pointerleave", reset);
        reset();
      };
    }
    setup();
    preference.addEventListener("change", setup);
    return () => {
      cleanup();
      preference.removeEventListener("change", setup);
    };
  }, [concept, paused]);
}

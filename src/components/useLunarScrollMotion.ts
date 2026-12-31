import { useEffect } from "react";

// Older mobile browsers lack view timelines. Sample the real position so that
// lazy content above the portrait never leaves the parallax on its last frame.
function followPortrait() {
  const panel = document.querySelector<HTMLElement>(".story-campaign");
  if (!panel || CSS.supports("view-timeline: --amanda block")) return;
  let frame = 0;
  const update = () => {
    frame = 0;
    const { top, height } = panel.getBoundingClientRect();
    const progress = Math.min(
      1,
      Math.max(0, (innerHeight - top) / (innerHeight + height)),
    );
    panel.style.setProperty("--portrait-delay", -progress + "s");
  };
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function stop() {
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
    cancelAnimationFrame(frame);
    frame = 0;
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      stop();
      if (!entry.isIntersecting) return;
      queue();
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
    },
    { rootMargin: "160px 0px" },
  );
  observer.observe(panel);
  return () => {
    observer.disconnect();
    stop();
    panel.style.removeProperty("--portrait-delay");
  };
}

/** Load section reveals only when the visitor approaches the promo area. */
export function useLunarScrollMotion(enabled: boolean) {
  useEffect(() => {
    if (
      !enabled ||
      typeof window === "undefined" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const stopPortrait = followPortrait();
    let cancelled = false;
    let revertCtx: (() => void) | undefined;
    let timer = 0;

    const boot = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled) return;

        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const groups: Array<{
            trigger: string;
            targets: string;
            stagger?: number;
          }> = [
            {
              trigger: "#promo",
              targets: "#promo .promo-hub-head, #promo .promo-card",
              stagger: 0.08,
            },
            {
              trigger: "#story",
              targets: "#story .story-copy > *",
              stagger: 0.07,
            },
            {
              trigger: "#reviews",
              targets: "#reviews .customer-moment-card, #reviews .review-card",
              stagger: 0.06,
            },
            { trigger: "#faq", targets: "#faq .faq-item", stagger: 0.06 },
            {
              trigger: "#booking",
              targets:
                "#booking .inline-booking-copy, #booking .inline-booking-card",
              stagger: 0.1,
            },
            {
              trigger: "#visit",
              targets: "#visit .store-layout, #visit .store-hours-band",
              stagger: 0.1,
            },
          ];

          for (const g of groups) {
            const triggerEl = document.querySelector(g.trigger);
            const targetEls = document.querySelectorAll(g.targets);
            if (!triggerEl || !targetEls.length) continue;

            gsap.from(targetEls, {
              y: 24,
              opacity: 0,
              duration: 0.72,
              stagger: g.stagger ?? 0.07,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: triggerEl,
                start: "top 86%",
                once: true,
              },
            });
          }

          // Refresh coordinates after lazy images/content-visibility settle
          ScrollTrigger.refresh();
        });

        revertCtx = () => {
          ctx.revert();
        };
      } catch {
        // Gracefully skip animations if chunk fails to load
      }
    };

    // Keep scroll animations out of the hero's startup work.
    const promo = document.getElementById("promo");
    if (!promo) return stopPortrait;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        timer = window.setTimeout(boot, 0);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(promo);
    const story = document.getElementById("story");
    if (story) observer.observe(story);
    return () => {
      stopPortrait?.();
      cancelled = true;
      observer.disconnect();
      window.clearTimeout(timer);
      revertCtx?.();
    };
  }, [enabled]);
}

import { useEffect } from "react";

/**
 * Lazy-loads GSAP + ScrollTrigger after first paint/idle so initial bundle
 * stays featherlight (preserving 100/100 Lighthouse mobile & desktop).
 * Uses gsap.context() for clean React StrictMode teardown.
 */
export function useLunarScrollMotion(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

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
          // 1. Multi-layer scroll-scrubbed parallax strictly on #story frame stage
          const story = document.getElementById("story");
          if (story) {
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: story,
                start: "top 90%",
                end: "bottom 15%",
                scrub: 0.75,
              },
            });

            const glow = story.querySelector('[data-story-layer="glow"]');
            const ring = story.querySelector('[data-story-layer="ring"]');
            const back = story.querySelector('[data-story-layer="back"]');
            const front = story.querySelector('[data-story-layer="front"]');
            const shadow = story.querySelector('[data-story-layer="shadow"]');

            if (glow) tl.fromTo(glow, { y: 36, scale: 0.94 }, { y: -36, scale: 1.06, ease: "none" }, 0);
            if (ring) tl.fromTo(ring, { y: 46, rotation: -12 }, { y: -46, rotation: 16, ease: "none" }, 0);
            if (back) tl.fromTo(back, { y: 64, x: -16, rotation: -10 }, { y: -52, x: 18, rotation: -2, ease: "none" }, 0);
            if (front) tl.fromTo(front, { y: 50, x: 12, rotation: 5, scale: 0.95 }, { y: -42, x: -10, rotation: -3, scale: 1.04, ease: "none" }, 0);
            if (shadow) tl.fromTo(shadow, { scaleX: 0.86, opacity: 0.52 }, { scaleX: 1.08, opacity: 0.24, ease: "none" }, 0);

            gsap.from("#story .story-copy > *", {
              y: 22,
              opacity: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: story,
                start: "top 82%",
                once: true,
              },
            });
          }

          // 2. Smooth staggered section reveals across the rest of the landing page
          const groups: Array<{ trigger: string; targets: string; stagger?: number }> = [
            { trigger: "#promo", targets: "#promo .promo-hub-head, #promo .promo-card", stagger: 0.08 },
            { trigger: "#membership", targets: "#membership .membership-benefit-card", stagger: 0.07 },
            { trigger: "#atelier", targets: "#atelier .atelier-head, #atelier .atelier-card", stagger: 0.06 },
            { trigger: "#reviews", targets: "#reviews .customer-moment-card, #reviews .review-card", stagger: 0.06 },
            { trigger: "#faq", targets: "#faq .faq-item", stagger: 0.06 },
            { trigger: "#booking", targets: "#booking .inline-booking-copy, #booking .inline-booking-card", stagger: 0.1 },
            { trigger: "#visit", targets: "#visit .store-layout, #visit .store-hours-band", stagger: 0.1 },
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

    // Wait briefly so initial paint & Lighthouse LCP stay unblocked
    timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        (
          window as Window & {
            requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
          }
        ).requestIdleCallback(() => void boot(), { timeout: 1200 });
      } else {
        void boot();
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      revertCtx?.();
    };
  }, [enabled]);
}

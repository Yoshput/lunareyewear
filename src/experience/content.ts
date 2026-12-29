import { useEffect, useState } from "react";
import defaults from "./defaults.json";

export type Content = typeof defaults;

export function useContent() {
  const [content, setContent] = useState<Content>(defaults);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      // 1. Prefer unified Lunar platform CMS website settings when available
      try {
        const res = await fetch("/api/admin/content", { signal: controller.signal });
        if (res.ok) {
          const json = await res.json();
          const settings = json?.data;
          if (settings && typeof settings === "object") {
            const rawHeadline = typeof settings.heroHeadline === "string" ? settings.heroHeadline.trim() : "";
            const rawSlogan = typeof settings.heroSubheadline === "string" ? settings.heroSubheadline.trim() : "";
            const isLegacyHeadline = /upgrade mata|lihat lebih jernih/i.test(rawHeadline);
            const isLegacySlogan = /aestht?etic|termurah di tegal/i.test(rawSlogan);
            setContent((prev) => ({
              ...prev,
              headline: rawHeadline && !isLegacyHeadline ? rawHeadline : prev.headline,
              slogan: rawSlogan && !isLegacySlogan ? rawSlogan : prev.slogan,
            }));
            return;
          }
        }
      } catch {
        // Fall through to standalone local CMS endpoint
      }

      // 2. Fallback to standalone Vite CMS API (e.g. isolated landing tests)
      try {
        const r = await fetch("/api/lunar/content", { signal: controller.signal });
        if (!r.ok) throw Error();
        const data = await r.json();
        setContent(data);
      } catch {
        // Keep static defaults
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return content;
}

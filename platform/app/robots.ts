import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/**
 * app/robots.ts - robots.txt generator for Lunar Eyewear
 * Official Domain: https://lunareyewear.com
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/remote-camera", "/download/"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: ["/", "/llms.txt"],
        disallow: ["/admin/", "/api/", "/remote-camera", "/download/"],
      },
    ],
    sitemap: "https://lunareyewear.com/sitemap.xml",
    host: "https://lunareyewear.com",
  };
}

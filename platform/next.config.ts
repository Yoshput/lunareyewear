import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  outputFileTracingRoot: path.resolve(__dirname),
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=()" },
        ],
      },
      {
        source: "/(images|brand|glasses|katalog|marketplace)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default config;

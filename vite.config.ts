import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import cms from "./server/cms.mjs";
import { PLATFORM_PREFIXES } from "./server/platformRoutes.mjs";

const platformTarget = process.env.LUNAR_PLATFORM_URL?.trim();

function buildPlatformProxy(target) {
  const proxy = {
    "^/api/(?!lunar(?:/|$)).*": {
      target,
      changeOrigin: false,
      xfwd: true,
    },
  };
  for (const prefix of PLATFORM_PREFIXES) {
    proxy[prefix] = {
      target,
      changeOrigin: false,
      xfwd: true,
      ws: prefix === "/_next",
    };
  }
  return proxy;
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: "lunar-cms",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const decoded = decodeURIComponent(req.url || "");
          if (
            decoded.includes(".lunar-data") ||
            decoded.includes(".env") ||
            decoded.startsWith("/server/")
          ) {
            res.statusCode = 404;
            res.end();
            return;
          }
          next();
        });
        server.middlewares.use("/api/lunar", cms);
      },
    },
  ],
  server: {
    fs: { deny: ["**/.lunar-data/**", "**/.env*", "**/server/**"] },
    watch: { ignored: ["**/platform/**", "**/.lunar-data/**"] },
    ...(platformTarget ? { proxy: buildPlatformProxy(platformTarget) } : {}),
  },
});

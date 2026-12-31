import fs from "node:fs";
import path from "node:path";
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
    const route = prefix === "/glasses"
      ? "^/glasses/(?!glb(?:/|$)|forge3dassets(?:/|$))"
      : prefix;
    proxy[route] = {
      target,
      changeOrigin: false,
      xfwd: true,
      ws: prefix === "/_next",
    };
  }
  return proxy;
}

export default defineConfig({
  optimizeDeps: { esbuildOptions: { target: "es2022" } },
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
      writeBundle({ dir }) {
        if (!dir) return;
        // Avoid creating "Assets" before Vite's "assets" on case-insensitive
        // file systems. Original camera files stay outside the published build.
        fs.cpSync(path.resolve("public"), dir, {
          recursive: true,
          filter: (src) => !/\.heic$/i.test(src),
        });
      },
    },
  ],
  build: {
    copyPublicDir: false,
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three/")) return "three-vendor";
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/")
          ) {
            return "react-vendor";
          }
          if (id.includes("node_modules/lucide-react/")) return "icons-vendor";
        },
      },
    },
  },
  server: {
    fs: { deny: ["**/.lunar-data/**", "**/.env*", "**/server/**"] },
    watch: { ignored: ["**/platform/**", "**/.lunar-data/**"] },
    ...(platformTarget ? { proxy: buildPlatformProxy(platformTarget) } : {}),
  },
});

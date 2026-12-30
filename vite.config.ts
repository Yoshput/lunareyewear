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
      closeBundle() {
        const distDir = path.resolve("dist");
        if (!fs.existsSync(distDir)) return;
        for (const entry of fs.readdirSync(distDir)) {
          if (entry !== "Assets" && entry !== "assets") continue;
          const folder = path.join(distDir, entry);
          if (!fs.statSync(folder).isDirectory()) continue;
          for (const file of fs.readdirSync(folder)) {
            if (/\.heic$/i.test(file)) {
              fs.rmSync(path.join(folder, file), { force: true });
            }
          }
          if (entry === "Assets" && fs.readdirSync(folder).length === 0) {
            fs.rmdirSync(folder);
          }
        }
      },
    },
  ],
  build: {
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

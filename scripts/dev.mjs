import path from "node:path";
import { spawn } from "node:child_process";

const LANDING_PORT = Number(process.env.PORT || 5174);
const PLATFORM_PORT = Number(process.env.LUNAR_PLATFORM_PORT || 5180);

const nextBin = path.resolve("platform/node_modules/next/dist/bin/next");
const viteBin = path.resolve("node_modules/vite/bin/vite.js");

const platform = spawn(
  process.execPath,
  [nextBin, "dev", "--hostname", "127.0.0.1", "--port", String(PLATFORM_PORT)],
  {
    cwd: path.resolve("platform"),
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_SITE_URL: `http://localhost:${LANDING_PORT}`,
    },
  },
);

const vite = spawn(
  process.execPath,
  [viteBin, "--host", "0.0.0.0", "--port", String(LANDING_PORT), "--strictPort"],
  {
    cwd: process.cwd(),
    stdio: "inherit",
    env: {
      ...process.env,
      LUNAR_PLATFORM_URL: `http://127.0.0.1:${PLATFORM_PORT}`,
    },
  },
);

console.log(`\nLunar Eyewear unified dev starting on http://localhost:${LANDING_PORT}`);
console.log(`  Landing:    http://localhost:${LANDING_PORT}/`);
console.log(`  Design Lab: http://localhost:${LANDING_PORT}/design-lab`);
console.log(`  Try-On AR:  http://localhost:${LANDING_PORT}/try-on`);
console.log(`  Photobooth: http://localhost:${LANDING_PORT}/photobooth`);
console.log(`  Admin CMS:  http://localhost:${LANDING_PORT}/admin\n`);

let exiting = false;
function cleanup(code = 0) {
  if (exiting) return;
  exiting = true;
  if (!platform.killed) platform.kill();
  if (!vite.killed) vite.kill();
  process.exit(code);
}

platform.on("exit", (code) => {
  if (!exiting && code) cleanup(code);
});
vite.on("exit", (code) => {
  if (!exiting) cleanup(code ?? 0);
});

process.on("SIGINT", () => cleanup(0));
process.on("SIGTERM", () => cleanup(0));

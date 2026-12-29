import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

if (process.env.LUNAR_HOSTINGER_POSTINSTALL === "1") {
  process.exit(0);
}

// Skip auto-build during local Windows/macOS installs unless explicitly requested
if (process.platform !== "linux" && process.env.HOSTINGER_BUILD !== "1") {
  process.exit(0);
}

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const rootDir = process.cwd();
const platformDir = path.join(rootDir, "platform");

function run(args, extraEnv = {}) {
  console.log(`[hostinger-build] Running: ${npmCmd} ${args.join(" ")}`);
  const res = spawnSync(npmCmd, args, {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      LUNAR_HOSTINGER_POSTINSTALL: "1",
      ...extraEnv,
    },
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

const hasRootBuildTools =
  fs.existsSync(path.join(rootDir, "node_modules", ".bin", "tsc")) &&
  fs.existsSync(path.join(rootDir, "node_modules", ".bin", "vite"));

if (!hasRootBuildTools) {
  console.log("[hostinger-build] Installing root build tools (NODE_ENV=production skipped devDeps)...");
  run(["install", "--include=dev", "--ignore-scripts", "--no-audit", "--no-fund"], {
    NODE_ENV: "development",
  });
}

if (!fs.existsSync(path.join(platformDir, "node_modules", "next", "dist", "bin", "next"))) {
  console.log("[hostinger-build] Installing platform dependencies...");
  run(["--prefix", "platform", "install", "--include=dev", "--no-audit", "--no-fund"], {
    NODE_ENV: "development",
  });
} else {
  console.log("[hostinger-build] Syncing platform dependencies...");
  run(["--prefix", "platform", "install", "--include=dev", "--no-audit", "--no-fund"], {
    NODE_ENV: "development",
  });
}

console.log("[hostinger-build] Building root Vite landing + Next.js platform...");
run(["run", "build"], {
  NODE_ENV: "production",
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "https://lunareyewear.com",
});

const distIndex = path.join(rootDir, "dist", "index.html");
const nextBuildId = path.join(platformDir, ".next", "BUILD_ID");
if (!fs.existsSync(distIndex) || !fs.existsSync(nextBuildId)) {
  console.error(
    `[hostinger-build] Missing build output. dist/index.html=${fs.existsSync(distIndex)}, platform/.next/BUILD_ID=${fs.existsSync(nextBuildId)}`,
  );
  process.exit(1);
}

console.log("[hostinger-build] Build complete and ready to start.");

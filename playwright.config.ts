import { defineConfig } from "@playwright/test";
const port = Number(process.env.PLAYWRIGHT_PORT ?? 5190);
export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  use: { baseURL: `http://127.0.0.1:${port}`, channel: "chrome", headless: true },
  reporter: "list",
  workers: 1,
  webServer: {
    command: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: true,
    timeout: 30000,
  },
});



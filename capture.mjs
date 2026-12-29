/* global document */
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
for (const id of [
  "quiet-atelier",
  "sculptural-gallery",
  "electric-signature",
  "editorial-boutique",
  "lunar-horizon",
]) {
  await page.goto(`http://127.0.0.1:5173/design-lab?concept=${id}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `screenshots/${id}-desktop.png` });
}
await page.setViewportSize({ width: 390, height: 1000 });
await page.goto("http://127.0.0.1:5173/design-lab");
await page.screenshot({ path: "screenshots/quiet-mobile.png", fullPage: true });
await browser.close();

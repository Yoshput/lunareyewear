
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
await page.goto("http://127.0.0.1:5173/design-lab?lang=id", {
  waitUntil: "domcontentloaded",
});
await page.locator("#visit").scrollIntoViewIfNeeded();
await page.waitForTimeout(7000);
await page.screenshot({ path: "screenshots/store-desktop.png" });
await page.setViewportSize({ width: 390, height: 1000 });
await page.locator("#visit").scrollIntoViewIfNeeded();
await page.screenshot({ path: "screenshots/store-mobile.png" });
await browser.close();


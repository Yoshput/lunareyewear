import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("lunar_yearend_popup_seen_v1", "1"),
  );
  await page.goto("/?gallery=6");
  await expect(page.locator(".museum-view")).toBeInViewport();
});

async function walk(page: Page, fraction: number) {
  await page.locator("#sky-gallery").evaluate((track, f) => {
    const pin = track.querySelector<HTMLElement>(".sky-live")!;
    const start =
      scrollY +
      track.getBoundingClientRect().top -
      parseFloat(getComputedStyle(pin).top);
    window.scrollTo({
      top: start + f * (track.offsetHeight - pin.offsetHeight),
      behavior: "instant",
    });
  }, fraction);
  await expect
    .poll(() =>
      page
        .locator(".museum-progress")
        .evaluate(
          (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m11,
        ),
    )
    .toBeCloseTo(fraction, 2);
}

test.describe("Mobile museum", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });

  test("Amanda and the moon move in opposite directions after the museum", async ({
    page,
  }) => {
    const panel = page.locator(".story-campaign");
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator("img")).toBeInViewport();
    async function checkAt(top: number, direction: number) {
      await expect
        .poll(async () =>
          panel.evaluate(
            (el, [y, sign]) => {
              // The lazy-loaded sections above can change height on first visit.
              const delta = el.getBoundingClientRect().top - y;
              if (Math.abs(delta) > 1) {
                scrollBy({ top: delta, behavior: "instant" });
                return false;
              }
              const person = new DOMMatrixReadOnly(
                getComputedStyle(el.querySelector("img")!).transform,
              );
              const moon = new DOMMatrixReadOnly(
                getComputedStyle(el, "::before").transform,
              );
              return person.m42 * sign > 8 && moon.m42 * sign < -8;
            },
            [top, direction],
          ),
        )
        .toBe(true);
    }
    await checkAt(455, 1);
    await checkAt(85, -1);
    await checkAt(455, 1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(panel.locator("img")).toHaveCSS("transform", "none");
    await expect(panel.locator("img")).toHaveCSS("opacity", "1");
  });

  test("walk in both directions and tap a print for its full image", async ({
    page,
  }) => {
    const art = page.locator(".museum-art");
    await walk(page, 0.1);
    await expect(art).toHaveCount(8);
    await expect
      .poll(() =>
        art
          .locator("img")
          .evaluateAll((images) =>
            images.every(
              (img) =>
                img.naturalWidth > 0 &&
                img.currentSrc.includes("/images/museum/"),
            ),
          ),
      )
      .toBe(true);
    await art.first().tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("img")).toHaveAttribute(
      "src",
      "/images/atelier/store-wide.webp",
    );
    await dialog.locator(".gallery-navigation button").last().tap();
    await expect(dialog.locator("img")).toHaveAttribute(
      "src",
      "/images/atelier/store-island.webp",
    );
    await dialog.locator(".modal-close").tap();
    await expect(dialog).toHaveCount(0);
    await walk(page, 1);
    await expect(art.first()).toBeHidden();
    for (const index of [6, 7])
      await expect(art.nth(index)).toBeInViewport({ ratio: 0.98 });
    await walk(page, 0.1);
    await expect(art.first()).toBeInViewport();
  });

  test("recalculates the camera after rotation and on small screens", async ({
    page,
  }) => {
    for (const [width, height] of [
      [844, 390],
      [568, 320],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      await walk(page, 0.5);
      await expect(page.locator(".museum-view")).toBeInViewport({
        ratio: 0.98,
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await walk(page, 1);
      await expect(page.locator(".museum-art").last()).toBeInViewport({
        ratio: 0.98,
      });
    }
  });
});

test("desktop navigation also works when motion is reduced", async ({
  page,
}) => {
  await walk(page, 0.75);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await walk(page, 0.1);
  await expect(page.locator(".museum-art").first()).toBeInViewport();
  expect(
    await page
      .locator(".museum-world")
      .evaluate(
        (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41,
      ),
  ).toBe(0);
});

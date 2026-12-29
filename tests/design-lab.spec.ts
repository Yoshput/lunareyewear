import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.route("https://maps.google.com/**", (route) =>
    route.fulfill({
      body: "<html><body>Map fixture</body></html>",
      contentType: "text/html",
    }),
  );
  await page.addInitScript(() => localStorage.setItem("lunar-language", "en"));
});
const ids = [
  "quiet-atelier",
  "sculptural-gallery",
  "electric-signature",
  "editorial-boutique",
  "lunar-horizon",
];
for (const width of [360, 390, 768, 1440])
  for (const id of ids)
    test(`${id} responsive ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`/design-lab?concept=${id}`);
      await expect(page.locator("main h1")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      for (const section of [
        "collections",
        "products",
        "story",
        "care",
        "visit",
      ])
        await expect(page.locator("#" + section)).toHaveCount(1);
      await page.locator("footer").scrollIntoViewIfNeeded();
      await expect(page.locator("footer")).toBeVisible();
      expect(errors).toEqual([]);
    });
test("concept switching, history, focus view and mobile preview", async ({
  page,
}) => {
  await page.goto("/design-lab");
  await page.getByRole("button", { name: /02 Sculptural Gallery/ }).click();
  await expect(page.locator(".sculptural")).toBeVisible();
  await expect(page).toHaveURL(/sculptural-gallery/);
  await page.goBack();
  await expect(page.locator(".quiet")).toBeVisible();
  await page.getByRole("button", { name: "Focus view" }).click();
  await expect(
    page.getByRole("group", { name: "Design concepts" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Back to gallery" }).click();
  await page
    .getByRole("button", { name: "Mobile preview", exact: true })
    .click();
  await expect(
    page.frameLocator("iframe.mobile-preview").locator("main h1"),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Desktop preview", exact: true })
    .click();
  await expect(page.locator("iframe.mobile-preview")).toHaveCount(0);
});
test("product filters, favorites, preview and booking demo", async ({
  page,
}) => {
  await page.goto("/design-lab");
  await page.getByRole("button", { name: "Sun", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Save The Sol", exact: true }).click();
  await expect(page.locator(".save-status")).toContainText("1 frame");
  await page
    .getByRole("button", { name: "Preview The Sol", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator(".booking-banner button").click();
  await page.getByLabel("Demo name").fill("Alex");
  await page.getByLabel("Preferred date").fill("2027-12-25");
  await page.getByLabel("Sample time").selectOption("13:00");
  await page.getByRole("button", { name: "Preview demo booking" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "This is not a reservation.",
  );
  await page.getByRole("button", { name: "Back to exploring" }).click();
});
test("mobile navigation, collection action, contact and images", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design-lab");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Collections", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeVisible();
  await page.locator(".collection-tile").nth(1).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Connect with Lunar", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Talk to our team about frames",
  );
  await page.keyboard.press("Escape");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const broken = await page
    .locator("img")
    .evaluateAll((imgs) =>
      imgs
        .filter(
          (img) =>
            !(img as HTMLImageElement).complete ||
            (img as HTMLImageElement).naturalWidth === 0,
        )
        .map((img) => (img as HTMLImageElement).src),
    );
  expect(broken).toEqual([]);
});
for (const language of ["id", "en"])
  for (const concept of ids)
    test(`complete ${language} ${concept}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.goto(`/design-lab?concept=${concept}&lang=${language}`);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator(".lab-intro h1")).toHaveText(
        language === "id" ? "Perspektif baru Lunar." : "A new lens on Lunar.",
      );
      await expect(page.locator(".booking-banner button")).toHaveText(
        language === "id" ? "Jadwalkan cek mata" : "Book an eye check",
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.locator(".booking-banner button").click();
      await page
        .getByLabel(language === "id" ? "Nama untuk demo" : "Demo name")
        .fill("Alex");
      await page
        .getByLabel(language === "id" ? "Tanggal pilihan" : "Preferred date")
        .fill("2028-12-25");
      await page
        .getByLabel(language === "id" ? "Waktu contoh" : "Sample time")
        .selectOption("13:00");
      await page
        .getByRole("button", {
          name:
            language === "id"
              ? "Lihat simulasi pemesanan"
              : "Preview demo booking",
        })
        .click();
      await expect(page.getByRole("dialog")).toContainText(
        language === "id"
          ? "Ini bukan reservasi."
          : "This is not a reservation.",
      );
      await expect(page.getByRole("dialog")).toContainText(
        language === "id" ? "Desember" : "December",
      );
    });
test("language switch preserves concept, persists and synchronizes mobile preview", async ({
  page,
}) => {
  await page.goto("/design-lab?concept=lunar-horizon&lang=en");
  await page.getByRole("button", { name: "Indonesia", exact: true }).click();
  await expect(page.locator("main h1")).toContainText("Melampaui");
  await expect(page).toHaveURL(/concept=lunar-horizon&lang=id/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await page
    .getByRole("button", { name: "Pratinjau ponsel", exact: true })
    .click();
  await expect(
    page.frameLocator("iframe.mobile-preview").locator("html"),
  ).toHaveAttribute("lang", "id");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(
    page.frameLocator("iframe.mobile-preview").locator("html"),
  ).toHaveAttribute("lang", "en");
  await page
    .getByRole("button", { name: "Desktop preview", exact: true })
    .click();
  await page.locator(".concept-choice").first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
for (const concept of ids)
  test(`store integration ${concept}`, async ({ page }) => {
    await page.goto(`/design-lab?concept=${concept}&lang=id`);
    await expect(page.locator("header .official-logo")).toHaveAttribute(
      "src",
      "/brand/lunar-logo.png",
    );
    await expect(page.locator("#visit address")).toContainText(
      "Ruko Langon Square No.2",
    );
    await expect(page.locator(".live-map iframe")).toHaveAttribute(
      "src",
      /-6.8861174,109.1449208/,
    );
    await expect(page.locator(".store-actions a").nth(1)).toHaveAttribute(
      "href",
      /^https:\/\/wa.me\/6285258687315\?text=/,
    );
    await page.locator(".photo-selector button").nth(2).click();
    await expect(page.locator(".store-feature img")).toHaveAttribute(
      "src",
      /IMG_6139/,
    );
    await page.getByRole("button", { name: "Perbesar foto toko" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Foto berikutnya" }).click();
    await expect(page.locator(".store-lightbox-image")).toHaveAttribute(
      "src",
      /IMG_6140/,
    );
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Jeda animasi" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".design-preview")).toHaveAttribute(
      "data-motion-paused",
      "true",
    );
  });
test("reduced motion disables eyewear animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-lab?lang=id");
  await expect(page.locator(".eyewear-photo")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".eyewear-photo-shadow")).toHaveCSS(
    "animation-name",
    "none",
  );
});
for (const concept of ids)
  test(`automatic photo motion ${concept}`, async ({ page }) => {
    await page.goto(`/design-lab?concept=${concept}&lang=en`);
    const photo = page.locator(".eyewear-photo");
    await expect(photo).toBeVisible();
    await expect(photo).toHaveCSS("animation-name", "eyewear-drift");
    await expect(photo).toHaveJSProperty("complete", true);
    await expect(page.locator(".viewer-controls")).toHaveCount(0);
    const first = await photo.evaluate((el) => getComputedStyle(el).transform);
    await expect
      .poll(() => photo.evaluate((el) => getComputedStyle(el).transform))
      .not.toBe(first);
    await page.getByRole("button", { name: "Pause motion" }).click();
    await expect(photo).toHaveCSS("animation-play-state", "paused");
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(page.locator(".tegal-footer-art figcaption")).toContainText(
      "Tugu Poci",
    );
  });
test("animated photo stays within mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/design-lab?lang=en");
  const viewer = page.locator(".eyewear-photo-viewer");
  const box = await viewer.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  await expect(viewer.locator("img")).toBeVisible();
});

for (const concept of ids)
  test(`shared integrated footer ${concept}`, async ({ page }) => {
    await page.goto(`/design-lab?concept=${concept}&lang=id`);
    const footer = page.locator("footer.tegal-footer");
    await expect(footer).toHaveCount(1);
    await expect(footer.locator(".tegal-place")).toHaveCount(0);
    await expect(
      footer.getByRole("link", { name: /Kembali ke galeri desain/ }),
    ).toHaveCount(0);
    await expect(footer.locator(".tegal-footer-panel")).toHaveCSS(
      "border-radius",
      "0px",
    );
    await expect(footer).toHaveCSS("background-color", "rgb(247, 249, 252)");
    await expect(page.locator(".store-section")).toHaveCSS(
      "background-color",
      "rgb(247, 249, 252)",
    );
    await footer.locator("summary").click();
    await expect(footer.locator("details")).toHaveAttribute("open", "");
  });

for (const concept of ids)
  test(`clean titles and typography ${concept}`, async ({ page }) => {
    await page.goto(`/design-lab?concept=${concept}&lang=id`);
    await expect(
      page.locator("main .eyebrow:not(.product-info .eyebrow)"),
    ).toHaveCount(0);
    await expect(page.locator("main h1")).toHaveCSS(
      "font-family",
      /Inter/,
    );
    const text = await page.locator(".design-preview").innerText();
    expect(text.includes(String.fromCharCode(0x2014))).toBe(false);
  });

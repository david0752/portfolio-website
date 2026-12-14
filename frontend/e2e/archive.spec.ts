// A régi oldalak archív másolatai (public/archivum/): minden oldal betölt, nem indexelhető, nincs rajta szkript és
// beágyazás, semmit nem kér más helyről, minden saját kérése sikeres, nincs konzolhiba / CSP-sértés; a sáv visszavisz
// az esettanulmányra, a régi menü telefonon szkript nélkül is nyílik és a másolaton belül navigál.
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "@playwright/test";

import { collectErrors } from "./helpers.ts";

const PUBLIC = join(import.meta.dirname, "../public");
const PAGES = readdirSync(join(PUBLIC, "archivum"), { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith("index.html"))
  .map((file) => `/archivum/${file.replaceAll("\\", "/").replace(/index\.html$/, "")}`);

test("vannak archív oldalak", () => {
  expect(PAGES.length).toBeGreaterThan(0);
});

for (const path of PAGES) {
  test(`${path}: szkript és külső betöltés nélkül, hibátlanul betölt`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const foreign: string[] = [];
    const failed: string[] = [];
    page.on("request", (request) => {
      if (!request.url().startsWith("data:") && new URL(request.url()).origin !== origin) foreign.push(request.url());
    });
    page.on("response", (response) => {
      if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
    });
    const errors = await collectErrors(page);

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    expect(await page.evaluate(() => document.scripts.length)).toBe(0);
    await expect(page.locator("iframe, object, embed")).toHaveCount(0);
    // Végiggörgetve a lusta képek is betöltődnek.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    });
    await page.waitForLoadState("networkidle");
    expect(foreign, "más helyről kért fájlok").toEqual([]);
    expect(failed, "sikertelen kérések").toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("a sáv visszavisz az esettanulmányra (magyarul és angolul)", async ({ page }) => {
  await page.goto("/archivum/kunmadaras-drift/programok/");
  const bar = page.locator("#archive-bar");
  await expect(bar).toContainText("Archív másolat – a régi oldal, mentve");
  await expect(bar).toContainText("Archived copy – the old site, saved");
  await expect(bar.getByRole("link", { name: "← Back to the case study" })).toHaveAttribute("href", "/en/work/kunmadaras-drift/");
  await bar.getByRole("link", { name: "← Vissza a projekthez" }).click();
  await expect(page).toHaveURL(/\/munkak\/kunmadaras-drift\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kunmadaras Drift");
});

test("a régi menü a másolaton belül navigál (telefonon a menügomb szkript nélkül nyílik)", async ({ page }) => {
  await page.goto("/archivum/kunmadaras-drift/");
  if ((page.viewportSize()?.width ?? 0) < 922) {
    const menu = page.locator(".ast-mobile-header-content");
    await expect(menu).toBeHidden();
    await page.locator('label[for="archive-menu"]').click();
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Programok" }).click();
  } else {
    await page.locator("#ast-desktop-header").getByRole("link", { name: "Programok" }).click();
  }
  await expect(page).toHaveURL(/\/archivum\/kunmadaras-drift\/programok\/$/);
});

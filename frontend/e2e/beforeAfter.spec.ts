// Az előtte / utána csúszka (ui/BeforeAfter.tsx) a Kunmadaras projektoldalon: billentyűzettel mozdul, a nézetváltó
// asztali és mobil képpár között vált, a lapváltó oldalpárt vált (kattintással és nyilakkal) a keret méretének
// változása nélkül, és alatta link visz a régi oldal archív másolatára.
import { expect, test } from "@playwright/test";

import { hydrate } from "./helpers.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/munkak/kunmadaras-drift/");
  await hydrate(page, "BeforeAfter", 'input[type="range"]');
});

test("billentyűzettel mozgatható, és mobil nézetre vált", async ({ page }) => {
  const slider = page.getByRole("slider");
  await expect(slider).toHaveValue("50");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("51");
  await page.keyboard.press("Home");
  await expect(slider).toHaveValue("0");

  await expect(page.getByAltText("Új oldal – Főoldal, asztali nézet")).toBeVisible();
  await page.getByRole("button", { name: "Mobil" }).click();
  await expect(page.getByRole("button", { name: "Mobil" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByAltText("Új oldal – Főoldal, telefonos nézet")).toBeVisible();
});

test("a lapváltó oldalpárt vált kattintással és nyilakkal, a keret mérete nem változik", async ({ page }) => {
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(5);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  const before = await panel.boundingBox();

  const events = page.getByRole("tab", { name: "Programok" });
  await events.click();
  await expect(events).toHaveAttribute("aria-selected", "true");
  await expect(panel).toHaveAttribute("aria-labelledby", (await events.getAttribute("id"))!);
  const image = page.getByAltText("Régi oldal – Programok, asztali nézet");
  await expect(image).toBeVisible();
  // A kép valóban betöltődött és kitölti a keretet (nem csak az alt szöveg változott).
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => (element.complete ? element.naturalWidth : 0))).toBeGreaterThan(0);
  expect(await panel.boundingBox()).toEqual(before);
  const inner = await panel.evaluate((element) => ({ width: element.clientWidth, height: element.clientHeight }));
  const box = await image.boundingBox();
  expect(Math.abs(box!.width - inner.width)).toBeLessThan(1);
  expect(Math.abs(box!.height - inner.height)).toBeLessThan(1);

  // Nyilakkal a szomszédos lapra, Home / End a két végére; a fókusz a kiválasztott tabbal megy.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Pilótáknak" })).toBeFocused();
  await expect(page.getByRole("tab", { name: "Pilótáknak" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Kapcsolat" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Főoldal" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Kapcsolat" })).toBeFocused();
  await expect(page.getByAltText("Új oldal – Kapcsolat, asztali nézet")).toBeVisible();
  // A kiválasztott lap a tabsorrendben az egyetlen megállóhely.
  await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);

  // Nézetváltás után is a kiválasztott oldalpár marad.
  await page.getByRole("button", { name: "Mobil" }).click();
  await expect(page.getByAltText("Régi oldal – Kapcsolat, telefonos nézet")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "vízszintes görgetés").toBe(true);
});

test("a csúszka alatti link a régi oldal archív másolatára visz", async ({ page }) => {
  const link = page.getByRole("link", { name: "A régi oldal teljes archív másolata" });
  await expect(link).toHaveAttribute("href", "/archivum/kunmadaras-drift/");
  await link.click();
  await expect(page).toHaveURL(/\/archivum\/kunmadaras-drift\/$/);
  await expect(page.locator("#archive-bar")).toContainText("Archív másolat");
});

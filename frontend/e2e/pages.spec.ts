// Minden oldal mindkét nyelven: betölt, egy főcíme van, nincs konzolhiba, CSP-sértés és vízszintes görgetés, a nyelvi
// párja létezik. Plusz a 404 oldal és a „Következő projekt” lépegetés (a lista végén megáll).
import { expect, test } from "@playwright/test";

import { collectErrors } from "./helpers.ts";

const PAGES = [
  "/",
  "/adatvedelem/",
  "/munkak/",
  "/munkak/kunmadaras-drift/",
  "/munkak/projektkoveto/",
  "/en/",
  "/en/privacy/",
  "/en/work/",
  "/en/work/kunmadaras-drift/",
  "/en/work/projektkoveto/",
];

for (const path of PAGES) {
  test(`${path} hibátlanul betölt`, async ({ page, request }) => {
    const errors = await collectErrors(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    // Végiggörgetve a client:visible szigetek is betöltődnek, a hibájuk is ide fut be.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "vízszintes görgetés").toBe(true);
    // A nyelvváltó és a hreflang ugyanarra a párra mutat, és az a pár létezik.
    const other = await page.locator(`link[rel="alternate"][hreflang="${path.startsWith("/en/") ? "hu" : "en"}"]`).getAttribute("href");
    expect((await request.get(new URL(other!).pathname)).status()).toBe(200);
    expect(errors).toEqual([]);
  });
}

test("nem létező címre 404 oldal jön, főcímmel", async ({ page }) => {
  const response = await page.goto("/nincs-ilyen-oldal/");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveCount(1);
});

for (const { slug, end, href } of [
  { slug: "kunmadaras-drift", end: "Összes munka", href: "/#munkak" },
  { slug: "projektkoveto", end: "Minden projektem", href: "/munkak/" },
]) {
  test(`${slug}: a csoportja utolsó projektje, nincs következő, a lista gombja van helyette`, async ({ page }) => {
    await page.goto(`/munkak/${slug}/`);
    await expect(page.getByText("Következő projekt")).toHaveCount(0);
    await expect(page.locator("article footer").getByRole("link", { name: end })).toHaveAttribute("href", href);
  });
}

test("a kezdőlap Saját használatra szekciójából a program oldalára, onnan ugyanoda vissza", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sajat").getByRole("link", { name: /Projektkövető/ }).click();
  await expect(page).toHaveURL(/\/munkak\/projektkoveto\/?$/);
  await page.locator("article").getByRole("link", { name: "Saját használatra" }).click();
  await expect(page).toHaveURL(/\/#sajat$/);
  await expect(page.locator("#sajat h2")).toBeInViewport();
  // A cím a menüsáv alatt áll, nem ér hozzá. A sima görgetés végét meg kell várni: útközben bármekkora lehet a távolság.
  const gap = () => page.evaluate(() => document.querySelector("#sajat h2")!.getBoundingClientRect().top - document.querySelector("header")!.getBoundingClientRect().bottom);
  await expect
    .poll(async () => {
      const first = await gap();
      await page.waitForTimeout(200);
      return first < 200 && first === (await gap());
    })
    .toBe(true);
  expect(await gap()).toBeGreaterThan(12);
});

test("a Minden projektem oldalon elöl az ügyfélmunkák, alattuk a saját programok", async ({ page }) => {
  await page.goto("/munkak/");
  await expect(page.locator("main h2")).toHaveText(["Ügyfeleknek", "Saját használatra"]);
});

for (const lang of ["hu", "en"] as const) {
  test(`a megosztási kép létezik és 1200×630-as (${lang})`, async ({ page, request }) => {
    await page.goto(lang === "hu" ? "/" : "/en/");
    const url = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(url).toMatch(/^https:\/\//);
    const response = await request.get(new URL(url!).pathname);
    expect(response.status()).toBe(200);
    // A PNG fejlécében a 16. bájttól a szélesség, a 20.-tól a magasság áll.
    const png = await response.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /Dávid/);
  });
}

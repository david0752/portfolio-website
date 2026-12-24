// Világos / sötét téma: az első látogatás az eszköz beállítását követi (menet közben is), a menü gombja átváltja, a
// választás újratöltés és oldalváltás után is megmarad, és már az oldal scriptjei előtt érvényes (nincs felvillanás).
import { expect, test, type Page } from "@playwright/test";

const theme = (page: Page) => page.locator("html").getAttribute("data-theme");
const background = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
const DARK = "rgb(7, 11, 20)";
const LIGHT = "rgb(248, 249, 252)";

async function openToggle(page: Page) {
  await page.waitForSelector('astro-island[component-url*="/Navbar."]:not([ssr])', { state: "attached" });
  if ((page.viewportSize()?.width ?? 0) < 1024) await page.getByRole("button", { name: "Menü megnyitása" }).click();
  return page.getByRole("button", { name: /^Váltás (világos|sötét) témára$/ });
}

test("az eszköz beállítását követi, menet közben is", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await background(page)).toBe(DARK);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await background(page)).toBe(LIGHT);
});

test("a gomb átváltja, a választás újratöltés és oldalváltás után is marad", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await (await openToggle(page)).click();
  expect(await background(page)).toBe(DARK);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#070b14");
  await page.reload();
  expect(await theme(page)).toBe("dark");
  await page.goto("/en/work/kunmadaras-drift/");
  expect(await theme(page)).toBe("dark");
});

test("a másik nyitott lap és a Vissza gombbal visszahozott oldal is átveszi a választást", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: "dark" });
  await other.goto("/adatvedelem/");
  await (await openToggle(other)).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  // A Playwright kikapcsolja a böngésző visszalépési gyorsítótárát, ezért a visszatérés eseményét a teszt adja ki.
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  expect(await theme(page)).toBe("light");
});

test("világos témában a projektkártya fókuszkerete is az oldal színéhez igazodik", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const ring = await page.locator("a.project-card").first().evaluate((element) => getComputedStyle(element).getPropertyValue("--focus-ring").trim());
  expect(ring).toBe("#08708c");
});

test("a téma az oldal saját scriptjei nélkül is a helyén van", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.route("**/_astro/*.js", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(await background(page)).toBe(LIGHT);
});

test("a képre írt szöveg és a nagyító ablak világos témában is sötét alapon áll", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/munkak/kunmadaras-drift/");
  const token = (selector: string) => page.locator(selector).first().evaluate((element) => getComputedStyle(element).getPropertyValue("--page").trim());
  expect(await token("dialog.lightbox")).toBe("#070b14");
  await page.goto("/");
  expect(await token(".project-card")).toBe((page.viewportSize()?.width ?? 0) >= 1024 ? "#070b14" : "#f8f9fc");
});

// A kezdőlap két kipróbálható része: a hét csúszkája (Automatizálás) és a mini admin (Rólam). A csúszka annyi napot vált át,
// ahányra húzzák; a mini admin gombjai a döntés eredményét mutatják; váltáskor egyik doboz mérete sem változik.
import { expect, test, type Page } from "@playwright/test";

import { hydrate } from "./helpers.ts";

// Tizedre kerekítve: a böngésző ugyanarra a dobozra 380.5 és 380.49997 px-et is visszaad.
const height = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((element) => Math.round(element.getBoundingClientRect().height * 10) / 10);

test("a csúszka napról napra átveszi a kézi munkát, ugrás nélkül", async ({ page }) => {
  await page.goto("/");
  await hydrate(page, "WeekPlanner", "#week-slider");
  const slider = page.getByRole("slider", { name: "Húzd végig a héten" });
  const done = page.locator('#automatizalas li[data-done="true"]');
  const before = await height(page, "#automatizalas ol");
  await expect(done).toHaveCount(2);
  await expect(page.getByText("Heti összesítő, kézzel összeadva")).toBeHidden();
  await expect(page.getByText("Kész riport a postafiókodban reggelre")).toBeVisible();

  await slider.press("End");
  await expect(done).toHaveCount(5);
  await expect(slider).toHaveAttribute("aria-valuetext", "Az egész hét magától megy");
  await slider.press("Home");
  await expect(done).toHaveCount(0);
  await expect(page.getByText("Heti összesítő, kézzel összeadva")).toBeVisible();
  await expect(page.getByText("Kész riport a postafiókodban reggelre")).toBeHidden();
  expect(await height(page, "#automatizalas ol")).toBe(before);
});

for (const path of ["/", "/en/"]) {
  test(`${path}: húzás közben a csúszka a helyén marad, bármilyen hosszú az állapotszöveg`, async ({ page }) => {
    if ((page.viewportSize()?.width ?? 0) < 640) await page.setViewportSize({ width: 393, height: 852 });
    // Mozgás nélkül, különben a blokk beúszása számítana elmozdulásnak.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await hydrate(page, "WeekPlanner", "#week-slider");
    const slider = page.locator("#week-slider");
    await slider.press("Home");
    const offset = () => page.evaluate(() => Math.round((document.querySelector("#week-slider")!.getBoundingClientRect().top - document.querySelector("#automatizalas")!.getBoundingClientRect().top) * 10) / 10);
    const start = await offset();
    for (let day = 1; day <= 5; day++) {
      await slider.press("ArrowRight");
      await expect(slider).toHaveValue(String(day));
      expect(await offset(), `${day}. nap`).toBe(start);
    }
  });
}

test("a csúszkán induló függőleges görgetés nem állítja át a napokat", async ({ page }) => {
  await page.goto("/");
  await hydrate(page, "WeekPlanner", "#week-slider");
  const slider = page.locator("#week-slider");
  await slider.dispatchEvent("pointerdown", { pointerType: "touch" });
  await slider.fill("4");
  await expect(page.locator('#automatizalas li[data-done="true"]')).toHaveCount(4);
  await slider.dispatchEvent("pointercancel", { pointerType: "touch" });
  await expect(slider).toHaveValue("2");
  await expect(page.locator('#automatizalas li[data-done="true"]')).toHaveCount(2);
});

test("a mini admin gombjai: elfogadás, újra, elutasítás", async ({ page }) => {
  await page.goto("/");
  await hydrate(page, "ApprovalDemo", "#rolam astro-island button");
  const demo = page.locator("#rolam astro-island");
  const before = await height(page, "#rolam");

  // Dupla kattintás is csak egyszer számít.
  await demo.getByRole("button", { name: "Elfogadom" }).dblclick();
  await expect(demo.locator("[aria-live]")).toContainText("A visszaigazolás az utalási adatokkal már el is ment");
  await expect(demo.getByText("10 szabad hely a 40-ből")).toBeVisible();
  expect(await height(page, "#rolam")).toBe(before);

  await demo.getByRole("button", { name: "Újra" }).click();
  await demo.getByRole("button", { name: "Elutasítom" }).press("Enter");
  await expect(demo.getByRole("button", { name: "Újra" })).toBeFocused();
  await expect(demo.locator("[aria-live]")).toContainText("a hely szabad maradt");
  await expect(demo.getByText("11 szabad hely a 40-ből")).toBeVisible();
  expect(await height(page, "#rolam")).toBe(before);
});

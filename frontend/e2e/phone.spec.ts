// A telefonszám a Kapcsolat blokkban és a láblécben: telefonon hívható link, laptopon kattintással másolható.
import { expect, test } from "@playwright/test";

test("telefonszám: telefonon tel: link, laptopon másolás", async ({ page, context, browserName }) => {
  await page.goto("/");
  const links = page.locator('a[href="tel:+36302418545"]');
  await expect(links).toHaveCount(2);
  const copy = page.locator('[data-copy="+36 30 241 8545"]');
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    for (const link of await links.all()) await expect(link).toBeVisible();
    for (const button of await copy.all()) await expect(button).toBeHidden();
    return;
  }
  for (const link of await links.all()) await expect(link).toBeHidden();
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const button of await copy.all()) {
    await button.click();
    await expect(button).toHaveText("Másolva");
    if (browserName === "chromium") expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("+36 30 241 8545");
  }
});

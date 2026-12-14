// Közös böngészős lépések a régi oldalak mentéséhez (capture.ts) és az előtte / utána képekhez (pairs.ts): a négy
// ablakméret, az oldal megnyitása és kivárása, a végiggörgetés (lusta képek, beúszó elemek) és a süti-sávok elrejtése.
import { devices, type Browser, type BrowserContext, type BrowserContextOptions, type Page } from "@playwright/test";

// Első képernyő: 1536×864 (a fejlesztő laptopja 125%-on) és 390×844 (telefon), kétszeres felbontásban.
// Teljes oldal: ugyanezek a szélességek egyszeres felbontásban (a 2× teljes oldal hosszú lapoknál a böngésző korlátjába ütközik).
export const VIEWPORTS = {
  desktop: { viewport: { width: 1536, height: 864 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: devices["Pixel 7"].userAgent },
} satisfies Record<string, BrowserContextOptions>;
export type ViewportName = keyof typeof VIEWPORTS;

// Mérő- és hirdetési kérések: a mentéshez nem kellenek, és a régi oldal statisztikáját sem rontjuk.
const TRACKERS = /googletagmanager|google-analytics|doubleclick|googleadservices|facebook\.net|connect\.facebook|hotjar|clarity\.ms/;

// Süti-hozzájárulás sávok (Complianz, CookieYes, Cookie Law Info, GDPR Cookie Compliance) és a betöltéskor feljövő
// Elementor-felugrók (akciós hirdetés): a képernyőképen az oldal maga kell, nem a fölé nyíló réteg.
const HIDE_BANNERS = `#cmplz-cookiebanner-container, .cmplz-cookiebanner, .cmplz-soft-cookiewall, #cmplz-manage-consent,
  .cky-consent-container, .cky-overlay, #cookie-law-info-bar, #moove_gdpr_cookie_info_bar,
  .elementor-popup-modal { display: none !important; }`;
export const HIDE_STYLE_ID = "archive-capture-hide";

export async function newContext(
  browser: Browser,
  view: ViewportName,
  scale: 1 | 2,
  extra: BrowserContextOptions = {},
): Promise<BrowserContext> {
  const context = await browser.newContext({ ...VIEWPORTS[view], deviceScaleFactor: scale, locale: "hu-HU", ...extra });
  await context.route(TRACKERS, (route) => route.abort());
  await context.addInitScript(
    ({ css, id }) => {
      document.addEventListener("DOMContentLoaded", () => {
        const style = document.createElement("style");
        style.id = id;
        style.textContent = css;
        document.head.append(style);
      });
    },
    { css: HIDE_BANNERS, id: HIDE_STYLE_ID },
  );
  return context;
}

// Megnyitja az oldalt, és megvárja, amíg elcsendesedik (a beágyazott videók miatt a hálózat sosem áll le teljesen).
export async function open(page: Page, url: string): Promise<number> {
  const response = await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  // A beúszó elemek (Elementor animációk, betöltő takarók) ideje.
  await page.waitForTimeout(1500);
  return response?.status() ?? 0;
}

// Lassan végiggörget (a lusta képek és a görgetésre beúszó elemek betöltődnek), majd vissza a tetejére; azonnali
// ugrásokkal, mert a „scroll-behavior: smooth” oldalakon a lépések egymásba futnának.
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  });
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(800);
}

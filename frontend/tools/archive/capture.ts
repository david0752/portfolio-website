// A régi oldal mentése az élő oldalról (npm run archive:capture -- <slug>), az old-sites/<slug> mappába:
// - raw/: minden aloldal a szkriptek lefutása utáni HTML-lel, a megjelenített képek, stíluslapok, betűtípusok és a
//   YouTube-borítóképek, plus manifest.json (ebből készül a statikus másolat: build.ts);
// - screenshots/: első képernyő asztali (1536×864) és telefon (390×844) méretben 2×, és a teljes oldal 1×.
// Rögzített aloldal-lista nélkül a kezdőlapról bejárja az oldal összes saját linkjét (menü → kategóriák → termékek).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { chromium, type BrowserContext, type Response } from "@playwright/test";

import { HIDE_STYLE_ID, newContext, open, scrollThrough, type ViewportName } from "./browser.ts";
import { CSS_URL, fileKey, fileLocation, type Manifest } from "./files.ts";
import { normalizePath, pageName, siteFromArgs, type ArchivePage } from "./sites.ts";

const site = siteFromArgs();
const rawDir = join(site.rawDir, "raw");
const shotDir = join(site.rawDir, "screenshots");
const host = new URL(site.origin).host;
const hosts = new Set([host, `www.${host}`, ...(site.extraHosts ?? [])]);
// Ezekről a helyekről mentünk fájlt: az oldal saját domainje, a Google Fonts és a YouTube-borítóképek.
const fileHosts = new Set([...hosts, "fonts.googleapis.com", "fonts.gstatic.com", "i.ytimg.com"]);
// Bejáráskor ezek nem oldalak (WordPress belső címek, hírcsatornák, fájlok).
const NOT_A_PAGE = /\/(wp-json|wp-admin|wp-login|wp-content|wp-includes|feed|comments|xmlrpc|cart|kosar|checkout|penztar|my-account)\b|\.[a-z0-9]{2,4}$/i;
const CRAWL_LIMIT = 200;

const manifest: Manifest = { site: site.slug, origin: site.origin, capturedAt: new Date().toISOString(), pages: [], files: {}, youtube: {} };

async function store(url: string, body: Buffer, type: string): Promise<void> {
  const key = fileKey(url);
  if (manifest.files[key]) return;
  const file = fileLocation(url);
  manifest.files[key] = { file, type };
  await mkdir(dirname(join(rawDir, file)), { recursive: true });
  await writeFile(join(rawDir, file), body);
}

// Amit a böngésző magától letöltött (stíluslap, kép, betűtípus), azt menti.
function listen(context: BrowserContext): void {
  context.on("response", (response: Response) => {
    const url = response.url();
    const type = response.request().resourceType();
    if (!url.startsWith("http") || response.status() !== 200 || !["stylesheet", "image", "font"].includes(type)) return;
    if (!fileHosts.has(new URL(url).host) || manifest.files[fileKey(url)]) return;
    response
      .body()
      .then((body) => store(url, body, response.headers()["content-type"] ?? ""))
      .catch(() => undefined);
  });
}

// Egy fájl letöltése akkor is, ha a böngésző nem kérte (pl. a src kép a srcset helyett, telefonos háttérkép).
async function fetchFile(context: BrowserContext, url: string): Promise<boolean> {
  if (!fileHosts.has(new URL(url).host)) return false;
  if (manifest.files[fileKey(url)]) return true;
  const response = await context.request.get(url, { failOnStatusCode: false }).catch(() => null);
  if (!response || response.status() !== 200) return false;
  await store(url, await response.body(), response.headers()["content-type"] ?? "");
  return true;
}

// A stíluslapok képei és @import-jai (a CSS címéhez képest), a Google Fonts CSS-ből csak a latin és latin-ext
// betűkészlet (a magyar ő/ű a latin-extben van). A saját betűtípus-fájlokból csak az kell, amit a böngésző betöltött.
async function fetchCssReferences(context: BrowserContext): Promise<void> {
  const done = new Set<string>();
  for (let round = 0; round < 3; round++) {
    const sheets = Object.entries(manifest.files).filter(([key, { type, file }]) => !done.has(key) && (type.includes("css") || file.endsWith(".css")));
    if (!sheets.length) return;
    for (const [key, { file }] of sheets) {
      done.add(key);
      const css = await readFile(join(rawDir, file), "utf8");
      const base = key;
      if (new URL(base).host === "fonts.googleapis.com") {
        for (const block of css.split("/*").slice(1)) {
          const subset = block.slice(0, block.indexOf("*/")).trim();
          const url = /url\((https:[^)]+\.woff2)\)/.exec(block)?.[1];
          if (url && (subset === "latin" || subset === "latin-ext")) await fetchFile(context, url);
        }
        continue;
      }
      for (const match of css.matchAll(/@import\s+(?:url\()?\s*['"]?([^'")\s;]+)/g)) await fetchFile(context, new URL(match[1], base).href);
      for (const match of css.matchAll(CSS_URL)) {
        const ref = match[2].trim();
        if (ref.startsWith("data:") || !/\.(jpe?g|png|webp|gif|svg|avif)(\?|#|$)/i.test(ref)) continue;
        await fetchFile(context, new URL(ref, base).href);
      }
    }
  }
}

const browser = await chromium.launch();
const views: ViewportName[] = ["desktop", "mobile"];
const contexts = {
  first: Object.fromEntries(await Promise.all(views.map(async (view) => [view, await newContext(browser, view, 2)]))) as Record<ViewportName, BrowserContext>,
  full: Object.fromEntries(await Promise.all(views.map(async (view) => [view, await newContext(browser, view, 1)]))) as Record<ViewportName, BrowserContext>,
};
for (const context of [...Object.values(contexts.first), ...Object.values(contexts.full)]) listen(context);
await mkdir(shotDir, { recursive: true });
await mkdir(join(rawDir, "pages"), { recursive: true });

const queue: ArchivePage[] = site.pages ? [...site.pages] : [{ name: "", path: "/" }];
const seen = new Set(queue.map((page) => normalizePath(page.path)));

while (queue.length) {
  const target = queue.shift()!;
  const url = new URL(target.path, site.origin).href;
  const shotName = target.name.replaceAll("/", "__") || "fooldal";
  console.log(`[${manifest.pages.length + 1}] ${url}`);

  // Első képernyő 2×, a lap tetején (a süti-sáv elrejtve).
  for (const view of views) {
    const page = await contexts.first[view].newPage();
    const status = await open(page, url);
    if (status !== 200) console.warn(`  ${view}: HTTP ${status}`);
    await page.screenshot({ path: join(shotDir, `${shotName}-${view}.png`) });
    await page.close();
  }

  // Teljes oldal 1×, végiggörgetés után; az asztali nézetből a HTML és a hivatkozott fájlok.
  for (const view of views) {
    const context = contexts.full[view];
    const page = await context.newPage();
    await open(page, url);
    await scrollThrough(page);
    await page.screenshot({ path: join(shotDir, `${shotName}-${view}-full.jpg`), fullPage: true, type: "jpeg", quality: 85 });
    if (view === "desktop") {
      const snapshot = await page.evaluate((hideId) => {
        // A kép megjelenített szélessége asztali nézetben: a másolat ennek kétszeresére méretezi (legfeljebb 1600 px).
        for (const image of document.images) {
          const width = Math.ceil(image.getBoundingClientRect().width);
          if (width) image.setAttribute("data-archive-width", String(width));
        }
        document.getElementById(hideId)?.remove();
        const urls = new Set<string>();
        const add = (value: string | null | undefined) => {
          if (!value || value.startsWith("data:")) return;
          try {
            urls.add(new URL(value, location.href).href);
          } catch {
            // Érvénytelen cím: kimarad.
          }
        };
        for (const image of document.images) [image.currentSrc, image.getAttribute("src"), image.dataset.lazySrc, image.dataset.src].forEach(add);
        for (const link of document.querySelectorAll<HTMLLinkElement>("link[href]")) if (/stylesheet|icon/.test(link.rel)) add(link.href);
        const styles = [...document.querySelectorAll("[style], [data-lazy-style], [data-bg]")].map(
          (element) => `${element.getAttribute("style") ?? ""} ${element.getAttribute("data-lazy-style") ?? ""} url(${element.getAttribute("data-bg") ?? ""})`,
        );
        for (const text of [...styles, ...[...document.querySelectorAll("style")].map((style) => style.textContent ?? "")]) {
          for (const match of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) add(match[2]);
        }
        return {
          html: `<!DOCTYPE html>\n${document.documentElement.outerHTML}`,
          title: document.title,
          urls: [...urls],
          frames: [...document.querySelectorAll("iframe")].map((frame) => frame.src || frame.dataset.src || ""),
          links: [...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map((link) => link.href),
        };
      }, HIDE_STYLE_ID);

      const file = join("pages", `${shotName}.html`);
      await writeFile(join(rawDir, file), snapshot.html);
      manifest.pages.push({ name: target.name, path: target.path, url, title: snapshot.title, file });
      for (const ref of snapshot.urls) await fetchFile(context, ref);
      for (const frame of snapshot.frames) {
        const id = /youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/.exec(frame)?.[1];
        if (!id || manifest.youtube[id]) continue;
        for (const name of ["maxresdefault", "hqdefault"]) {
          const thumb = `https://i.ytimg.com/vi/${id}/${name}.jpg`;
          if (await fetchFile(context, thumb)) {
            manifest.youtube[id] = fileKey(thumb);
            break;
          }
        }
      }
      if (!site.pages) {
        for (const link of snapshot.links) {
          const parsed = new URL(link);
          const path = normalizePath(parsed.pathname);
          if (!hosts.has(parsed.host) || NOT_A_PAGE.test(parsed.pathname) || seen.has(path) || seen.size >= CRAWL_LIMIT) continue;
          seen.add(path);
          queue.push({ name: pageName(path), path });
        }
      }
    }
    await page.close();
  }
}

await fetchCssReferences(contexts.full.desktop);
await writeFile(join(rawDir, "manifest.json"), JSON.stringify(manifest, null, 2));
await browser.close();
console.log(`Kész: ${manifest.pages.length} oldal, ${Object.keys(manifest.files).length} fájl → ${site.rawDir}`);

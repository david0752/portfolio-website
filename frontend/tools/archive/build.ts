// A régi oldal statikus archív másolata a nyers mentésből (npm run archive:build -- <slug>): szkriptek, követők,
// süti-sáv, beágyazások és külső betöltések nélkül; csak a megjelenített képek (WebP, legfeljebb 1600 px, a
// megjelenített szélesség kétszeresére), a stíluslapok és a ténylegesen használt betűtípusok (saját helyről).
// Minden oldal saját szigorú CSP-t és noindex jelölést kap, a tetején egy keskeny sáv mondja, hogy ez archív másolat.
// Közzétett oldalnál a frontend/public/<publish.path> mappába kerül, különben az old-sites/<slug>/archive-ba.
import { copyFile, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";

import { chromium } from "@playwright/test";
import sharp from "sharp";

import { CSS_URL, fileKey, type Manifest } from "./files.ts";
import { normalizePath, REPO_ROOT, siteFromArgs } from "./sites.ts";

const site = siteFromArgs();
const rawDir = join(site.rawDir, "raw");
const manifest = JSON.parse(await readFile(join(rawDir, "manifest.json"), "utf8")) as Manifest;
// Az archívum címe az oldalon (perjellel a végén) és a mappája.
const prefix = site.publish?.path ?? `/archivum/${site.slug}/`;
const outDir = site.publish ? join(REPO_ROOT, "frontend/public", prefix) : join(site.rawDir, "archive");
const host = new URL(site.origin).host;
const siteHosts = [host, `www.${host}`, ...(site.extraHosts ?? [])];
const MAX_WIDTH = 1600;
const RASTER = /^image\/(jpeg|png|gif|webp|avif)/;

// Az archív oldalak CSP-je: semmilyen szkript, minden csak a saját helyről (a stílus attribútumok miatt unsafe-inline).
const CSP = "default-src 'none'; script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'";

// --- Fájlok: melyik eredeti cím hová kerül, és mekkora kép kell belőle ---------------------------------------------

const outputs = new Map<string, string>(); // fileKey → archív cím
const needed = new Map<string, number>(); // fileKey → kért képszélesség (px)
const used = new Set<string>(); // archív címek, az ütközések ellenőrzéséhez

function outputUrl(key: string): string {
  const existing = outputs.get(key);
  if (existing) return existing;
  const { file, type } = manifest.files[key];
  const url = new URL(key);
  let path: string;
  if (url.host === "fonts.googleapis.com") path = `_fonts/${file.split(/[\\/]/).pop()}`;
  else if (url.host === "fonts.gstatic.com") path = `_fonts${url.pathname}`;
  else if (url.host === "i.ytimg.com") path = `_youtube${url.pathname}`;
  else path = decodeURIComponent(url.pathname).slice(1);
  if (RASTER.test(type) && !type.includes("webp")) path = path.replace(/\.[a-z0-9]+$/i, "") + ".webp";
  else if (RASTER.test(type)) path = path.replace(/\.[a-z0-9]+$/i, ".webp");
  const result = prefix + path.split("/").map(encodeURIComponent).join("/");
  if (used.has(result)) throw new Error(`Két fájl ugyanarra a címre kerülne: ${result}`);
  used.add(result);
  outputs.set(key, result);
  return result;
}

// Az eredeti cím helyi párja, ha megvan a mentésben (és felírja, hogy kell, a kép kért szélességével); különben null.
function local(url: string, width = MAX_WIDTH): string | null {
  let key: string;
  try {
    key = fileKey(url);
  } catch {
    return null;
  }
  if (!manifest.files[key]) return null;
  needed.set(key, Math.max(needed.get(key) ?? 0, Math.min(MAX_WIDTH, width)));
  return outputUrl(key);
}

// CSS átírása: a hivatkozások a helyi párjukra, ami nincs meg, az kimarad (url → none, @import törölve), a
// @font-face-ből csak a meglévő woff2 / woff forrás marad (ha egy sincs, az egész blokk).
function rewriteCss(css: string, base: string): string {
  const resolve = (ref: string) => {
    try {
      return new URL(ref.trim(), base).href;
    } catch {
      return "";
    }
  };
  let result = css.replace(/@font-face\s*\{[^}]*\}/g, (block) => {
    const sources: string[] = [];
    for (const match of block.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)\s*(?:format\(\s*['"]?([\w-]+)['"]?\s*\))?/g)) {
      const format = match[3] ?? extname(match[2].split(/[?#]/)[0]).slice(1);
      if (format !== "woff2" && format !== "woff") continue;
      const found = local(resolve(match[2]));
      if (found) sources.push(`url("${found}") format("${format}")`);
    }
    if (!sources.length) return "";
    return block.replace(/src\s*:[^;}]*;?/g, "").replace(/\}$/, `src: ${sources.join(", ")};}`);
  });
  result = result.replace(/@import\s+(?:url\(\s*)?(['"]?)([^'")\s;]+)\1\s*\)?[^;]*;/g, (_, __, ref: string) => {
    const found = local(resolve(ref));
    return found ? `@import url("${found}");` : "";
  });
  return result.replace(CSS_URL, (match, _, ref: string) => {
    if (ref.startsWith("data:") || ref.startsWith(prefix)) return match;
    const found = local(resolve(ref));
    return found ? `url("${found}")` : "none";
  });
}

// --- Az archív sáv (minden oldal tetején) ------------------------------------------------------------------------

const capturedAt = new Date(manifest.capturedAt);
const date = {
  hu: new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeZone: "Europe/Budapest" }).format(capturedAt),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/Budapest" }).format(capturedAt),
};
const back = site.publish?.caseStudy;
const BAR = `<div id="archive-bar">
<p lang="hu"><strong>Archív másolat</strong> – a régi oldal, mentve ${date.hu}${back ? ` <a href="${back.hu}">← Vissza a projekthez</a>` : ""}</p>
<p lang="en"><strong>Archived copy</strong> – the old site, saved ${date.en}${back ? ` <a href="${back.en}">← Back to the case study</a>` : ""}</p>
</div>`;
// A sáv a régi oldal stílusaitól függetlenül néz ki (azonosítós választók), rendszerbetűvel (nincs betöltendő font).
// A mobil menü gombja szkript nélkül egy jelölőnégyzettel nyílik (#archive-menu, :has), az almenük kinyitva (a régi
// téma a telefonos elrendezést szkripttel kapcsolta be, ezért itt saját, egyszerű lista). A képkarusszelek (Swiper)
// szkript nélkül vízszintesen görgethető sávok, a nem működő nyilak és pöttyök nélkül. A beúszó animációk nem
// játszódnak le újra (az eredetin görgetésre indultak; itt betöltéskor mind egyszerre, oldalra kilógva).
const STYLE = `<style id="archive-style">
#archive-bar{all:initial;display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 24px;padding:8px 16px;background:#070b14;border-bottom:1px solid #1c2a44;font:13px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#a9b6cb}
#archive-bar p{all:unset;display:block}
#archive-bar strong{all:unset;color:#e8eef8;font-weight:600}
#archive-bar a{all:unset;cursor:pointer;color:#5b9bff;white-space:nowrap}
#archive-bar a:hover{color:#7fb1ff;text-decoration:underline;text-underline-offset:3px}
#archive-bar a:focus-visible{outline:2px solid #4de3ff;outline-offset:2px;border-radius:2px}
@media (max-width:767px){#archive-bar{font-size:12px;padding:6px 12px}}
.archive-embed{display:contents;color:#fff;text-decoration:none}
.archive-embed img{display:block;width:100%;height:100%;object-fit:cover}
.elementor-wrapper:has(>.archive-embed){position:relative}
.elementor-widget-video:has(.archive-embed){min-width:min(100%,300px)}
.archive-embed span{position:absolute;inset:auto 0 0 0;padding:8px 12px;background:rgba(0,0,0,.65);font:13px/1.4 system-ui,sans-serif;color:#fff}
.archive-embed.archive-map{display:grid;place-items:center;position:relative;min-height:300px;background:#e5e3df;color:#333}
.archive-map span{position:static;background:none;color:#333;font-size:15px;text-decoration:underline}
.animated{animation:none!important}
.swiper,.swiper-container{overflow-x:auto!important;scroll-snap-type:x mandatory;scrollbar-width:thin}
.swiper-wrapper{transform:none!important}
.swiper-slide{scroll-snap-align:start}
.elementor-swiper-button,.swiper-pagination{display:none!important}
#archive-menu{position:absolute;opacity:0;width:1px;height:1px}
#archive-menu:focus-visible+label{outline:2px solid #4de3ff}
@media (max-width:921px){
body:has(#archive-menu:checked) .ast-mobile-header-wrap .ast-mobile-header-content{display:block}
.ast-mobile-header-content ul{display:block!important;position:static!important;margin:0!important;padding:0!important;list-style:none;opacity:1!important;visibility:visible!important;width:auto!important;transform:none!important;box-shadow:none!important;border:0!important;background:#fff!important}
.ast-mobile-header-content li{display:block!important;width:100%!important;margin:0!important;border-bottom:1px solid #eaeaea}
.ast-mobile-header-content a.menu-link{display:block!important;padding:15px 20px!important;color:#000!important;font-size:16px!important}
.ast-mobile-header-content .sub-menu a.menu-link{padding-left:36px!important}
.ast-mobile-header-content .ast-menu-toggle,.ast-mobile-header-content .dropdown-menu-toggle{display:none!important}
}
</style>`;

// --- Oldalak --------------------------------------------------------------------------------------------------

// Az eredeti oldalcímek (és a régi menü további címei) → archív cím.
const pageUrls: Record<string, string> = {};
for (const page of manifest.pages) {
  const target = page.name ? `${prefix}${page.name}/` : prefix;
  const config = site.pages?.find((item) => item.path === page.path);
  for (const path of [page.path, ...(config?.aliases ?? [])]) pageUrls[normalizePath(path)] = target;
}

// Minden mentett fájl archív címe előre (a böngészőben futó átírás ebből dolgozik; a ténylegesen használtakat a
// local() jegyzi fel utána).
const fileUrls: Record<string, string> = {};
for (const key of Object.keys(manifest.files)) fileUrls[key] = outputUrl(key);
const youtube: Record<string, string> = {};
for (const [id, key] of Object.entries(manifest.youtube)) youtube[id] = fileUrls[key];

await rm(outDir, { recursive: true, force: true });
const browser = await chromium.launch();
// Szkriptek nélkül, minden kérés letiltva: csak a DOM-ot alakítjuk át, a régi oldal kódja nem fut.
const context = await browser.newContext({ javaScriptEnabled: false });
await context.route("**/*", (route) => route.abort());
const page = await context.newPage();

for (const captured of manifest.pages) {
  const source = await readFile(join(rawDir, captured.file), "utf8");
  await page.setContent(source, { waitUntil: "domcontentloaded" });
  const result = await page.evaluate(
    ({ base, prefix, siteHosts, pageUrls, fileUrls, youtube, csp, bar, style }) => {
      const fileKey = (url: URL) => (url.host === "fonts.googleapis.com" ? url.href : `${url.origin}${url.pathname}`);
      const resolve = (value: string | null): URL | null => {
        if (!value) return null;
        try {
          return new URL(value, base);
        } catch {
          return null;
        }
      };
      const needed: { url: string; width: number }[] = [];
      const localFile = (value: string | null, width = 1600): string | null => {
        const url = resolve(value);
        const found = url && fileUrls[fileKey(url)];
        if (found && url) needed.push({ url: url.href, width });
        return found || null;
      };
      const remove = (selector: string) => document.querySelectorAll(selector).forEach((element) => element.remove());

      // Szkriptek, követők, süti-sáv, a WordPress belső hivatkozásai, a közösségi előnézet adatai.
      remove("script, noscript, object, embed, template, base, video, audio, #archive-capture-hide");
      remove("#cmplz-cookiebanner-container, .cmplz-cookiebanner, .cmplz-soft-cookiewall, #cmplz-manage-consent, .cmplz-manage-consent, .elementor-popup-modal");
      // A süti-bővítmény stílusai és állapotosztályai (a „banner aktív” állapot minden kattintást letiltana).
      remove('link[href*="/complianz/"], link[href*="cmplz"], style[id^="cmplz"]');
      for (const element of [document.documentElement, document.body]) {
        for (const name of Array.from(element.classList)) if (name.startsWith("cmplz-")) element.classList.remove(name);
      }
      remove('meta[property^="og:"], meta[name^="twitter:"], meta[name="generator"], meta[name="robots"], meta[name^="msapplication"], meta[name*="verification"]');
      for (const link of document.querySelectorAll("link")) {
        if (!/^(stylesheet|icon|shortcut icon|apple-touch-icon)$/i.test(link.rel.trim())) link.remove();
      }
      // A téma- és bővítménykészítők puszta reklámlinkjei (a lábléc saját szövege marad).
      for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href*="wpastra.com"], a[href*="monsterinsights.com"]')) {
        const previous = link.previousSibling;
        if (previous?.nodeType === Node.TEXT_NODE) previous.textContent = (previous.textContent ?? "").replace(/\s*\|?\s*Powered by\s*$/i, "");
        link.remove();
      }
      remove('img[src*="monsterinsights"]');

      // Beágyazások: a YouTube-videó helyén a borítóképe (link a videóra), a térkép helyén link a térképre.
      for (const frame of document.querySelectorAll("iframe")) {
        const src = frame.getAttribute("src") || frame.getAttribute("data-lazy-src") || frame.getAttribute("data-src") || "";
        const id = /youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/.exec(src)?.[1];
        const link = document.createElement("a");
        link.className = "archive-embed";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const label = document.createElement("span");
        if (id) {
          link.href = `https://www.youtube.com/watch?v=${id}`;
          if (youtube[id]) {
            const image = document.createElement("img");
            image.src = youtube[id];
            image.alt = "";
            image.loading = "lazy";
            // A beágyazás méretét adja tovább, mint az iframe (a rugalmas elrendezés ebből számol szélességet).
            image.width = Number(frame.getAttribute("width")) || 640;
            image.height = Number(frame.getAttribute("height")) || 360;
            link.append(image);
          }
          label.textContent = `Videó: ${frame.title || "YouTube"} (YouTube, új lapon)`;
        } else if (/google\.[a-z.]+\/maps|maps\.google/.test(src)) {
          const query = resolve(src)?.searchParams.get("q") ?? "";
          link.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
          link.classList.add("archive-map");
          link.style.height = frame.getAttribute("height") ? `${frame.getAttribute("height")}px` : "";
          label.textContent = `Térkép: ${query || frame.title} (Google Térkép, új lapon)`;
        } else {
          frame.remove();
          continue;
        }
        link.append(label);
        frame.replaceWith(link);
      }

      // Lusta betöltés: a valódi kép a helyére, a méretváltozatok (srcset) nélkül; az emoji-képek helyén az emoji.
      for (const image of document.querySelectorAll("img")) {
        if (image.classList.contains("emoji")) {
          image.replaceWith(image.alt);
          continue;
        }
        const lazy = image.getAttribute("data-lazy-src") || image.getAttribute("data-src");
        if (lazy && (!image.getAttribute("src") || image.getAttribute("src")!.startsWith("data:"))) image.setAttribute("src", lazy);
        for (const name of ["srcset", "sizes", "data-lazy-src", "data-lazy-srcset", "data-lazy-sizes", "data-src", "data-srcset"]) image.removeAttribute(name);
        image.classList.remove("lazyload", "rocket-lazyload");
      }
      for (const element of document.querySelectorAll("[data-lazy-style]")) {
        element.setAttribute("style", `${element.getAttribute("style") ?? ""};${element.getAttribute("data-lazy-style")}`);
        element.removeAttribute("data-lazy-style");
      }
      for (const element of document.querySelectorAll("[data-bg]")) {
        element.setAttribute("style", `${element.getAttribute("style") ?? ""};background-image:url("${element.getAttribute("data-bg")}")`);
        element.removeAttribute("data-bg");
      }
      // A szkript által később megjelenített elemek látszanak; a nyújtott szekciók JS-szel mért szélessége kimarad
      // (különben telefonon vízszintes görgetés lenne).
      document.querySelectorAll(".elementor-invisible").forEach((element) => element.classList.remove("elementor-invisible"));
      document.querySelectorAll(".e-con").forEach((element) => element.classList.add("e-lazyloaded"));
      for (const element of document.querySelectorAll<HTMLElement>(".elementor-section-stretched")) {
        element.style.removeProperty("width");
        element.style.removeProperty("left");
      }

      // Eseménykezelők és javascript: linkek (a CSP úgyis tiltaná őket, de konzolhibát adnának).
      for (const element of document.querySelectorAll("*")) {
        for (const name of element.getAttributeNames()) if (name.startsWith("on")) element.removeAttribute(name);
      }
      // A „print” médiával töltött stíluslap betöltés után váltott volna „all”-ra.
      document.querySelectorAll('link[rel="stylesheet"][media="print"]').forEach((link) => link.setAttribute("media", "all"));

      // Képek, stíluslapok, ikonok a helyi párjukra; ami nincs meg, kimarad (semmi nem töltődik más helyről).
      for (const image of document.querySelectorAll("img")) {
        const width = Number(image.getAttribute("data-archive-width")) * 2 || 1600;
        image.removeAttribute("data-archive-width");
        const found = localFile(image.getAttribute("src"), Math.min(1600, width));
        if (found) {
          image.setAttribute("src", found);
          image.setAttribute("loading", "lazy");
          image.setAttribute("decoding", "async");
        } else if (!image.getAttribute("src")?.startsWith("data:") && !image.getAttribute("src")?.startsWith(prefix)) image.remove();
      }
      for (const link of document.querySelectorAll("link")) {
        const found = localFile(link.getAttribute("href"));
        if (found) link.setAttribute("href", found);
        else link.remove();
      }

      // Linkek: a mentett oldalakra az archív párjuk, az oldal más belső címei (és a nagyított képek) nem kattinthatók,
      // a külső linkek új lapon nyílnak.
      for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
        const raw = link.getAttribute("href") ?? "";
        link.removeAttribute("data-elementor-open-lightbox");
        if (raw.startsWith("#") || /^(mailto|tel):/i.test(raw)) continue;
        const url = resolve(raw);
        if (!url || url.protocol === "javascript:") {
          link.removeAttribute("href");
          continue;
        }
        if (siteHosts.includes(url.host)) {
          const path = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
          const target = pageUrls[path];
          if (target) link.setAttribute("href", target + url.hash);
          else link.removeAttribute("href");
          continue;
        }
        if (link.classList.contains("archive-embed")) continue;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      // Űrlapok: megmaradnak a régi kinézettel, de nem küldhetők el.
      for (const form of document.querySelectorAll("form")) {
        form.removeAttribute("action");
        form.removeAttribute("method");
        form.querySelectorAll("input, textarea, select, button").forEach((control) => control.setAttribute("disabled", ""));
      }

      // Mobil menü szkript nélkül: a gomb helyett címke egy jelölőnégyzethez (a stílus a #archive-style-ban).
      const toggle = document.querySelector(".ast-mobile-header-wrap .menu-toggle");
      if (toggle) {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = "archive-menu";
        checkbox.setAttribute("aria-label", "Menü");
        const label = document.createElement("label");
        label.htmlFor = "archive-menu";
        label.className = toggle.className;
        label.innerHTML = toggle.innerHTML;
        toggle.replaceWith(checkbox, label);
      }

      // Fej: karakterkészlet, CSP és noindex legelöl, a cím jelzi, hogy archív másolat; a sáv a body elejére.
      document.querySelectorAll("meta[charset], meta[http-equiv]").forEach((meta) => meta.remove());
      document.head.insertAdjacentHTML(
        "afterbegin",
        `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="robots" content="noindex, nofollow">`,
      );
      document.title = `${document.title} (archív másolat)`;
      document.head.insertAdjacentHTML("beforeend", style);
      document.body.insertAdjacentHTML("afterbegin", bar);
      return { html: `<!DOCTYPE html>\n${document.documentElement.outerHTML}`, needed };
    },
    { base: captured.url, prefix, siteHosts, pageUrls, fileUrls, youtube, csp: CSP, bar: BAR, style: STYLE },
  );

  for (const { url, width } of result.needed) local(url, width);
  for (const key of Object.values(manifest.youtube)) if (result.html.includes(fileUrls[key])) local(key, 1280);

  // Beágyazott stílusok és style attribútumok: a hivatkozásaik a helyi párjukra.
  const html = result.html
    .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g, (_, open: string, css: string, close: string) => open + rewriteCss(css, captured.url) + close)
    .replace(/ style="([^"]*)"/g, (_, css: string) => {
      const decoded = css.replaceAll("&quot;", '"').replaceAll("&amp;", "&");
      return ` style="${rewriteCss(decoded, captured.url).replaceAll("&", "&amp;").replaceAll('"', "&quot;")}"`;
    });
  const file = join(outDir, captured.name, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
await browser.close();

// --- A használt fájlok kiírása (a stíluslapok újabb fájlokat kérhetnek, ezért amíg van új) -------------------------

const written = new Set<string>();
while (needed.size > written.size) {
  for (const [key, width] of needed) {
    if (written.has(key)) continue;
    written.add(key);
    const { file, type } = manifest.files[key];
    const source = join(rawDir, file);
    const target = join(outDir, decodeURIComponent(outputUrl(key).slice(prefix.length)));
    await mkdir(dirname(target), { recursive: true });
    if (RASTER.test(type)) {
      await sharp(source, { animated: false }).resize({ width, withoutEnlargement: true }).webp({ quality: 62, effort: 6 }).toFile(target);
    } else if (type.includes("css") || file.endsWith(".css")) {
      await writeFile(target, rewriteCss(await readFile(source, "utf8"), key));
    } else {
      await copyFile(source, target);
    }
  }
}

let total = 0;
for (const url of [...written].map((key) => outputUrl(key))) total += (await stat(join(outDir, decodeURIComponent(url.slice(prefix.length))))).size;
for (const captured of manifest.pages) total += (await stat(join(outDir, captured.name, "index.html"))).size;
console.log(`Kész: ${manifest.pages.length} oldal, ${written.size} fájl, ${(total / 1024 / 1024).toFixed(2)} MB → ${outDir}`);

/**
 * Megosztási képek (Facebook, Messenger, LinkedIn): public/share-hu.png és share-en.png, 1200×630 px.
 * Az oldal saját szövegeiből (i18n) és a logóból készül a sötét téma színeivel; ha a főcím vagy a logó változik, futtasd újra:
 *   npm run share-image
 * Ha a kép tartalma lényegesen megváltozik, a fájl nevét is érdemes váltani (Layout.astro), mert a Facebook a régi
 * címhez tartozó képet hosszan megjegyzi.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { chromium } from "@playwright/test";

import { OWNER } from "../src/content/site.ts";
import { LANGUAGES, messages, type Lang } from "../src/i18n/index.ts";

const ROOT = join(import.meta.dirname, "..");
const FONTS = join(ROOT, "node_modules/@fontsource-variable/geist/files");

// A betűkészlet két szelete (latin és latin-ext az ő, ű miatt), a HTML-be ágyazva.
const fontFace = (subset: string, range: string) => {
  const data = readFileSync(join(FONTS, `geist-${subset}-wght-normal.woff2`)).toString("base64");
  return `@font-face { font-family: Geist; font-weight: 100 900; src: url(data:font/woff2;base64,${data}) format("woff2"); unicode-range: ${range}; }`;
};
const fonts = fontFace("latin", "U+0000-00FF, U+2000-206F") + fontFace("latin-ext", "U+0100-024F");

// Az index.css-ben elöl a sötét téma színei állnak (always-dark), a keresés az elsőt veszi: a kép így az oldallal egyezik.
const css = readFileSync(join(ROOT, "src/index.css"), "utf8");
const color = (name: string) => {
  const value = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i").exec(css)?.[1];
  if (!value) throw new Error(`Hiányzó szín az index.css-ben: --${name}`);
  return value;
};

function html(lang: Lang): string {
  const { titleWords, titleRest } = messages(lang).hero;
  const [first, second] = OWNER.name[lang].split(" ");
  const lines = titleWords.map((word, index) => `<span>${index === 0 ? word : word.toLowerCase()}${index < titleWords.length - 1 ? "," : ""}</span>`);

  return `<!doctype html><html lang="${lang}"><style>${fonts}
    * { box-sizing: border-box; margin: 0; }
    body { position: relative; display: flex; flex-direction: column; justify-content: space-between; width: 1200px; height: 630px; padding: 64px 76px 68px;
      background: radial-gradient(70% 90% at 85% 0%, color-mix(in srgb, ${color("accent")} 20%, transparent), transparent) ${color("page")};
      color: ${color("ink")}; font-family: Geist; overflow: hidden; }
    body::before { content: ""; position: absolute; inset: 0; background-size: 60px 60px; background-position: center top;
      background-image: linear-gradient(to right, ${color("line")} 1px, transparent 1px), linear-gradient(to bottom, ${color("line")} 1px, transparent 1px);
      mask-image: linear-gradient(105deg, transparent 35%, black); opacity: 0.7; }
    .logo { position: relative; display: flex; align-items: baseline; font-size: 54px; font-weight: 600; letter-spacing: -0.03em; line-height: 1; }
    .logo i { color: ${color("accent")}; font-style: normal; }
    .logo b { width: 0.5em; height: 0.12em; margin-left: 0.08em; background: ${color("neon")}; }
    h1 { position: relative; font-size: 82px; font-weight: 600; letter-spacing: -0.035em; line-height: 1.08; }
    h1 span { display: block; color: ${color("accent")}; }
  </style><body><p class="logo">${first}<i>.</i>${second}<b></b></p><h1>${lines.join("")}${titleRest}</h1></body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const { code } of LANGUAGES) {
  await page.setContent(html(code));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(ROOT, `public/share-${code}.png`) });
  console.log(`public/share-${code}.png`);
}
await browser.close();

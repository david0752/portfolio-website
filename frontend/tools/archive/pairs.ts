// Az előtte / utána csúszka képei (npm run archive:pairs -- <slug> <új oldal címe> [pár neve…]):
// - előtte: a régi oldal mentett első képernyője (capture.ts, old-sites/<slug>/screenshots);
// - utána: az új oldal ugyanakkora ablakban, 2×, sötét témával, magyar böngészővel, a süti-hozzájárulás már eldöntve,
//   a látogatásmérő kérése letiltva (a bemutató statisztikáját nem rontja). A nyers PNG az old-sites/<slug>/new-screenshots-ba kerül.
// Kimenet: frontend/src/assets/projects/<slug>/{old,new}-<pár>-desktop-{1200,2400}.webp és -mobile-780.webp.
// Az új oldal címe parancssori paraméter, mert a bemutató címe nem kerülhet a nyilvános repóba.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { chromium } from "@playwright/test";
import sharp from "sharp";

import { newContext, open, type ViewportName } from "./browser.ts";
import { REPO_ROOT, siteFromArgs } from "./sites.ts";

const site = siteFromArgs();
const newOrigin = process.argv[3];
const only = process.argv.slice(4);
if (!site.comparison || !newOrigin) throw new Error("Használat: npm run archive:pairs -- <slug> <új oldal címe> [pár neve…]");

const assets = join(REPO_ROOT, "frontend/src/assets/projects", site.slug);
const newShots = join(site.rawDir, "new-screenshots");
await mkdir(newShots, { recursive: true });
// Asztali kép két méretben (1200 a laptopnak, 2400 a nagy felbontású kijelzőnek), a mobil a 2× képernyőkép (780 px).
const SIZES: Record<ViewportName, number[]> = { desktop: [1200, 2400], mobile: [780] };

async function encode(source: string, name: string, view: ViewportName): Promise<void> {
  for (const width of SIZES[view]) {
    await sharp(source).resize({ width }).webp({ quality: 80, effort: 6 }).toFile(join(assets, `${name}-${view}-${width}.webp`));
  }
}

const browser = await chromium.launch();
for (const view of ["desktop", "mobile"] as const) {
  const context = await newContext(browser, view, 2, { colorScheme: "dark" });
  // A hozzájárulási sáv nem kell a képre (külső tartalom nélkül, ahogy az első látogató elutasítás után látja).
  await context.addInitScript(() => localStorage.setItem("kd-consent-v1", JSON.stringify({ external: false, decidedAt: new Date().toISOString() })));
  await context.route(/\/api\/analytics\//, (route) => route.abort());
  for (const pair of site.comparison.pairs) {
    if (only.length && !only.includes(pair.name)) continue;
    const page = await context.newPage();
    const status = await open(page, new URL(pair.path, newOrigin).href);
    if (status !== 200) throw new Error(`${pair.path}: HTTP ${status}`);
    const after = join(newShots, `${pair.name}-${view}.png`);
    await page.screenshot({ path: after });
    await page.close();
    await encode(after, `new-${pair.name}`, view);
    await encode(join(site.rawDir, "screenshots", `${pair.old || "fooldal"}-${view}.png`), `old-${pair.name}`, view);
    console.log(`${pair.name} (${view}) kész`);
  }
  await context.close();
}
await browser.close();

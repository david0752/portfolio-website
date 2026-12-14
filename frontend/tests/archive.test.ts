// A régi oldalak archív másolatai (public/archivum/, tools/archive/build.ts): szkript, beágyazás és külső betöltés
// nélküli, nem indexelhető oldalak saját szigorú CSP-vel; minden hivatkozott fájl és belső link a másolaton belül
// létezik; a sáv a projekt létező esettanulmány-oldalaira visz vissza; a projekt archív linkje létező másolatra mutat.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { projects } from "../src/content/projects.ts";
import { paths } from "../src/i18n/index.ts";

const PUBLIC = join(import.meta.dirname, "../public");
const pages = readdirSync(join(PUBLIC, "archivum"), { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith("index.html"))
  .map((file) => ({ file, html: readFileSync(join(PUBLIC, "archivum", file), "utf8") }));

// Egy archív cím (pl. /archivum/x/programok/ vagy /archivum/x/_fonts/a.woff2) a public mappában.
const exists = (url: string) => existsSync(join(PUBLIC, decodeURIComponent(url.split(/[?#]/)[0]), url.endsWith("/") ? "index.html" : ""));
// A projektek esettanulmány-oldalai mindkét nyelven (az archív sáv ezekre visz vissza).
const caseStudyPaths = new Set(projects.filter((project) => project.hasCaseStudy).flatMap((project) => [paths("hu").project(project.slug), paths("en").project(project.slug)]));

describe("archív másolatok", () => {
  it("vannak archív oldalak, és minden archív linkű projekt másolata létezik", () => {
    expect(pages.length).toBeGreaterThan(0);
    for (const project of projects) {
      const archive = project.comparison?.archive;
      if (archive) expect(existsSync(join(PUBLIC, archive, "index.html")), archive).toBe(true);
    }
  });

  it.each(pages)("$file: nincs szkript, beágyazás, külső betöltés; szigorú CSP és noindex", ({ html }) => {
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<(iframe|object|embed|video|audio|noscript)\b/i);
    // Eseménykezelő attribútum (onload=, onclick= …) és javascript: link sincs.
    expect(html).not.toMatch(/\son[a-z]+="/i);
    expect(html).not.toMatch(/javascript:/i);
    const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? "";
    expect(csp).toContain("script-src 'none'");
    expect(csp).toContain("default-src 'none'");
    expect(html).toMatch(/<meta name="robots" content="noindex/);
    // Más helyről semmi: képek, stíluslapok, ikonok és CSS url()-ek csak saját (gyökér-relatív) címek.
    expect(html).not.toMatch(/<(img|link|source)\b[^>]*\s(src|href|srcset)="(https?:)?\/\//i);
    expect(html).not.toMatch(/url\((&quot;|['"])?(https?:)?\/\//i);
  });

  it.each(pages)("$file: minden hivatkozott fájl és belső link létezik, a sáv létező esettanulmányra visz", ({ html }) => {
    const refs = [...html.matchAll(/<(?:img|link)\b[^>]*\s(?:src|href)="(\/[^"]+)"/g), ...html.matchAll(/url\((?:&quot;|['"])?(\/[^"')&]+)/g)].map((match) => match[1]);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(exists(ref), ref).toBe(true);
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="(\/archivum\/[^"#]*)/g)) expect(exists(href), href).toBe(true);
    const bar = /<div id="archive-bar">([\s\S]*?)<\/div>/.exec(html)?.[1] ?? "";
    const back = [...bar.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(back.length).toBe(2);
    for (const href of back) expect(caseStudyPaths.has(href), href).toBe(true);
  });

  it("a stíluslapok sem töltenek be semmit máshonnan, és minden hivatkozásuk létezik", () => {
    const sheets = readdirSync(join(PUBLIC, "archivum"), { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css"));
    expect(sheets.length).toBeGreaterThan(0);
    for (const sheet of sheets) {
      const css = readFileSync(join(PUBLIC, "archivum", sheet), "utf8");
      for (const [, , ref] of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
        if (ref.startsWith("data:")) continue;
        expect(ref.startsWith("/archivum/"), `${sheet}: ${ref}`).toBe(true);
        expect(exists(ref), `${sheet}: ${ref}`).toBe(true);
      }
      expect(css, sheet).not.toMatch(/@import\s+(url\()?['"]?(https?:)?\/\//);
    }
  });
});

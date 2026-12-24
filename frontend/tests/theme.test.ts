// A két téma színei (src/index.css): ugyanazok a szerepek mindkettőben, minden szövegszín olvasható (WCAG AA, 4.5:1)
// minden háttéren, a gomb felirata is, és a böngészősáv színe (utils/theme.ts) az oldal hátterével egyezik.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { THEME_COLORS } from "../src/utils/theme.ts";

const css = readFileSync(join(import.meta.dirname, "../src/index.css"), "utf8");

function tokens(blockStart: string): Record<string, string> {
  const start = css.indexOf(blockStart);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/--([a-z-]+): (#[0-9a-f]{6});/g)].map((match) => [match[1], match[2]]));
}

const THEMES = { dark: tokens("@utility always-dark {"), light: tokens(':root[data-theme="light"] {') };

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("témák", () => {
  it("a világos téma minden színt megad, amit a sötét", () => {
    expect(Object.keys(THEMES.dark).length).toBeGreaterThan(10);
    expect(Object.keys(THEMES.light)).toEqual(Object.keys(THEMES.dark));
  });

  for (const theme of ["dark", "light"] as const) {
    const color = THEMES[theme];

    it(`${theme}: minden szövegszín legalább 4.5:1 minden háttéren`, () => {
      for (const text of ["ink", "body", "muted", "accent"]) {
        for (const ground of ["page", "band", "card"]) expect(contrast(color[text], color[ground]), `${text} / ${ground}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(color.ink, color["card-hi"])).toBeGreaterThanOrEqual(4.5);
    });

    it(`${theme}: a gomb felirata és a fókuszkeret olvasható`, () => {
      for (const ground of ["accent", "accent-hover", "accent-pressed"]) expect(contrast(color["on-accent"], color[ground]), ground).toBeGreaterThanOrEqual(4.5);
      for (const ground of ["page", "band", "card"]) expect(contrast(color.neon, color[ground]), ground).toBeGreaterThanOrEqual(3);
    });

    it(`${theme}: a böngészősáv színe az oldal háttere`, () => {
      expect(THEME_COLORS[theme]).toBe(color.page);
    });
  }
});

// A projektadatok (content/projects.ts) szabályai: minden szöveg mindkét nyelven, a keresőkbe kerülő cím és leírás
// hossza, a galéria limitje és képei, az előtte / utána oldalpárok, a kiemelések limitje. Új projekt felvételekor ezek őrzik a szabályokat.
import { describe, expect, it } from "vitest";

import { clientProjects, COMPARISON_PAGE_LIMIT, ownProjects, projects, SCREENSHOT_LIMIT } from "../src/content/projects.ts";
import { OWNER } from "../src/content/site.ts";
import { messages } from "../src/i18n/index.ts";
import { HOME_LIMIT } from "../src/utils/featured.ts";

const LANGS = ["hu", "en"] as const;

describe("projektek", () => {
  it("a slugok egyediek", () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("minden szöveg mindkét nyelven ki van töltve, a listák egyforma hosszúak", () => {
    for (const project of projects) {
      for (const lang of LANGS) {
        for (const text of [project.type, project.tagline, project.summary, project.role]) expect(text[lang].trim(), project.slug).not.toBe("");
        for (const list of [project.features, project.highlights, project.decisions]) {
          expect(list[lang].length, project.slug).toBeGreaterThan(0);
          expect(list[lang].length, project.slug).toBe(list.hu.length);
        }
      }
    }
  });

  it("a projektoldal címe legfeljebb 60, a leírása (meta description) legfeljebb 155 karakter", () => {
    for (const project of projects) {
      for (const lang of LANGS) {
        const title = `${project.title} – ${messages(lang).work.caseStudy} | ${OWNER.name[lang]}`;
        expect(title.length, title).toBeLessThanOrEqual(60);
        expect(project.summary[lang].length, `${project.slug} (${lang})`).toBeLessThanOrEqual(155);
      }
    }
  });

  it(`projektenként legfeljebb ${SCREENSHOT_LIMIT} galériakép, mindegyik két nyelvű felirattal és méretváltozatokkal`, () => {
    for (const project of projects) {
      const shots = project.screenshots ?? [];
      expect(shots.length, project.slug).toBeLessThanOrEqual(SCREENSHOT_LIMIT);
      for (const shot of shots) {
        for (const lang of LANGS) expect(shot.caption[lang].trim(), project.slug).not.toBe("");
        expect(shot.src, project.slug).toMatch(/\.webp$/);
        expect(shot.srcSet, `${project.slug}: ${shot.caption.hu}`).toMatch(/^\S+ 800w, \S+ \d{4}w$/);
      }
      if (project.screenshotNote) for (const lang of LANGS) expect(project.screenshotNote[lang].trim()).not.toBe("");
    }
  });

  it(`az előtte / utána csúszkán legfeljebb ${COMPARISON_PAGE_LIMIT} oldalpár, mindegyik két nyelvű felirattal, mindkét nézet mindkét képével`, () => {
    const compared = projects.filter((project) => project.comparison);
    expect(compared.length).toBeGreaterThan(0);
    for (const project of compared) {
      const { pages, note } = project.comparison!;
      expect(pages.length, project.slug).toBeGreaterThan(0);
      expect(pages.length, project.slug).toBeLessThanOrEqual(COMPARISON_PAGE_LIMIT);
      for (const lang of LANGS) {
        const labels = pages.map((page) => page.label[lang].trim());
        expect(labels.every(Boolean), `${project.slug} (${lang})`).toBe(true);
        expect(new Set(labels).size, `${project.slug} (${lang}): ismétlődő felirat`).toBe(labels.length);
        if (note) expect(note[lang].trim()).not.toBe("");
      }
      for (const page of pages) {
        for (const shot of [page.shots.desktop.before, page.shots.desktop.after]) {
          expect(shot.srcSet, `${project.slug}: ${page.label.hu}`).toMatch(/^\S+ 1200w, \S+ 2400w$/);
        }
        for (const shot of [page.shots.mobile.before, page.shots.mobile.after]) expect(shot.src, `${project.slug}: ${page.label.hu}`).toMatch(/\.webp$/);
      }
    }
  });

  it("a saját programok külön csoportban vannak, az ügyfélmunkák között nem szerepelnek", () => {
    expect(ownProjects.map((project) => project.slug)).toContain("projektkoveto");
    expect(clientProjects.some((project) => project.own)).toBe(false);
    expect(clientProjects.length + ownProjects.length).toBe(projects.length);
  });

  it(`csoportonként legfeljebb ${HOME_LIMIT} kiemelt projekt`, () => {
    for (const group of [clientProjects, ownProjects]) expect(group.filter((project) => project.featured).length).toBeLessThanOrEqual(HOME_LIMIT);
  });
});

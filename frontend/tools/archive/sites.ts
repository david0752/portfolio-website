// A régi (felújított) oldalak mentésének beállításai: melyik oldal, mely aloldalai, hová kerül a nyers mentés és a
// statikus archív másolat. A capture.ts menti az élő oldalt (nyers HTML, fájlok, képernyőképek), a build.ts ebből
// készíti a szkriptek nélküli másolatot, a pairs.ts az előtte / utána csúszka képeit.
import { join } from "node:path";

// A repó gyökere (a tools/archive mappától két szinttel a frontend fölött).
export const REPO_ROOT = join(import.meta.dirname, "../../..");

export interface ArchivePage {
  // Az aloldal neve a másolatban (mappa és képernyőkép-fájl neve); a kezdőlapé üres.
  name: string;
  // Az eredeti cím útvonala, és a további útvonalak, amelyekkel a régi menü ugyanide mutat.
  path: string;
  aliases?: string[];
}

export interface Site {
  slug: string;
  origin: string;
  // A régi oldal saját linkjeiben előforduló további (pl. elgépelt) domainek, amelyek ugyanide mutatnak.
  extraHosts?: string[];
  // Rögzített aloldal-lista; ha nincs, a mentés a kezdőlapról bejárja az oldal összes saját linkjét.
  pages?: ArchivePage[];
  // Hová kerül a statikus másolat, és milyen címen szolgáljuk ki (publish = a portfólió public mappájába kerül).
  publish?: { path: string; caseStudy: { hu: string; en: string } };
  // A nyers mentés helye (old-sites/<slug>, git alól kizárva).
  rawDir: string;
  // Az előtte / utána csúszka oldalpárjai (pairs.ts): páronként a régi oldal mentett képernyőképének neve
  // (ArchivePage.name) és az új oldal útvonala. A képek neve: {old,new}-<name>-<nézet>-<szélesség>.webp.
  comparison?: { pairs: { name: string; old: string; path: string }[] };
}

const oldSites = (slug: string) => join(REPO_ROOT, "old-sites", slug);

export const SITES: Record<string, Site> = {
  "kunmadaras-drift": {
    slug: "kunmadaras-drift",
    origin: "https://kunmadarasdrift.hu",
    // A régi lábléc adatkezelési linkje elgépelt domainre mutat; a másolatban a mentett tájékoztatóra visz.
    extraHosts: ["kunmadarasdift.hu"],
    pages: [
      { name: "", path: "/" },
      { name: "programok", path: "/kunmadaras-drift/programok/", aliases: ["/programok/"] },
      { name: "pilotaknak", path: "/kunmadaras-drift/pilotaknak/", aliases: ["/pilotaknak/"] },
      { name: "galeria", path: "/kunmadaras-drift/galeria/", aliases: ["/galeria/"] },
      { name: "helyszin", path: "/kunmadaras-drift/helyszin/", aliases: ["/helyszin/"] },
      { name: "kapcsolat", path: "/kunmadaras-drift/kapcsolat/", aliases: ["/kapcsolat/"] },
      { name: "adatkezelesi-tajekoztato", path: "/adatkezelesi-tajekoztato/" },
    ],
    publish: {
      path: "/archivum/kunmadaras-drift/",
      caseStudy: { hu: "/munkak/kunmadaras-drift/", en: "/en/work/kunmadaras-drift/" },
    },
    rawDir: oldSites("kunmadaras-drift"),
    comparison: {
      pairs: [
        { name: "home", old: "", path: "/" },
        { name: "events", old: "programok", path: "/programok" },
        { name: "drivers", old: "pilotaknak", path: "/pilotaknak" },
        { name: "gallery", old: "galeria", path: "/galeria" },
        { name: "contact", old: "kapcsolat", path: "/kapcsolat" },
      ],
    },
  },
  // Későbbi esettanulmányhoz: csak mentés, nem kerül a portfólióra.
  quadraiders: {
    slug: "quadraiders",
    origin: "https://quadraiders.hu",
    rawDir: oldSites("quadraiders"),
  },
};

export function siteFromArgs(): Site {
  const slug = process.argv[2];
  const site = slug ? SITES[slug] : undefined;
  if (!site) throw new Error(`Ismeretlen oldal: ${slug ?? "(nincs megadva)"}. Ismert: ${Object.keys(SITES).join(", ")}`);
  return site;
}

// Az útvonal egységes alakja (perjellel a végén), hogy a /x és a /x/ ugyanaz legyen.
export function normalizePath(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

// Bejárt oldalnál az útvonalból lesz a név (pl. /kunmadaras-drift/programok/ → kunmadaras-drift/programok).
export function pageName(path: string): string {
  return normalizePath(path).replace(/^\/|\/$/g, "");
}

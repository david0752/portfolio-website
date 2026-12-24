/**
 * A portfólió projektjei, a kezdőlap Munkák és Saját használatra blokkja és a projektoldalak (munkak/<slug>) ebből épülnek.
 * Új projekt = új elem a tömbben. Csak valós, jóváhagyott tartalom kerülhet ide.
 */

import type { Lang } from "../i18n/index.ts";
import type { ComparisonPage, ComparisonShot, Project, Screenshot } from "../types/project.ts";
import projektkovetoCover from "../assets/projects/projektkoveto/cover.webp?url";

// Legfeljebb ennyi galériakép lehet projektenként; ha több, a build hibával megáll.
export const SCREENSHOT_LIMIT = 12;
// Legfeljebb ennyi oldalpár lehet az előtte / utána csúszkán (a lapváltó telefonon is két sorban elfér).
export const COMPARISON_PAGE_LIMIT = 6;

// Egy képfájl-család („<slug>/<név>-<szélesség>.webp”) méretei a globból, a legkisebb elöl. Elírt név = buildhiba.
function sizesOf(files: Record<string, string>, name: string): { url: string; width: number }[] {
  const sizes = Object.entries(files)
    .map(([file, url]) => ({ url, width: Number(file.match(new RegExp(`/${name}-(\\d+)\\.webp$`))?.[1]) }))
    .filter((size) => size.width)
    .sort((a, b) => a.width - b.width);
  if (!sizes.length) throw new Error(`Hiányzó kép: assets/projects/${name}-<szélesség>.webp`);
  return sizes;
}

// A galériaképek (assets/projects/<slug>/admin-*.webp, site-*.webp és programnál app-*.webp) URL-jei, méretenként külön
// fájlban (pl. admin-stats-800.webp, admin-stats-2400.webp). Mind bemutató adatbázisból készült, kitalált nevekkel.
const shotFiles = import.meta.glob<string>("../assets/projects/*/{admin,site,app}-*.webp", { eager: true, query: "?url", import: "default" });

// Galériakép a „<slug>/<név>” fájlcsaládból: a legkisebb méret a src, mind a srcSet-ben.
function screenshot(name: string, caption: Record<Lang, string>, admin = false): Screenshot {
  const sizes = sizesOf(shotFiles, name);
  return { src: sizes[0].url, srcSet: sizes.map((size) => `${size.url} ${size.width}w`).join(", "), caption, admin };
}

// Az előtte / utána csúszka képei (assets/projects/<slug>/{old,new}-<oldal>-{desktop,mobile}-<szélesség>.webp):
// 1536×864 és 390×844 px-es ablakban, kétszeres felbontásban készült első képernyők (tools/archive/pairs.ts),
// asztali 1200 + 2400, mobil 780 px széles WebP.
const pairFiles = import.meta.glob<string>("../assets/projects/*/{old,new}-*.webp", { eager: true, query: "?url", import: "default" });

function pairShot(name: string): ComparisonShot {
  const sizes = sizesOf(pairFiles, name);
  return sizes.length > 1 ? { src: sizes[0].url, srcSet: sizes.map((size) => `${size.url} ${size.width}w`).join(", ") } : { src: sizes[0].url };
}

// Egy oldalpár a „<slug>/<oldal>” nevű képekből (pl. kunmadaras-drift/events), a lapváltó feliratával.
function comparisonPage(name: string, label: Record<Lang, string>): ComparisonPage {
  const [slug, page] = name.split("/");
  const view = (kind: "desktop" | "mobile") => ({ before: pairShot(`${slug}/old-${page}-${kind}`), after: pairShot(`${slug}/new-${page}-${kind}`) });
  return { label, shots: { desktop: view("desktop"), mobile: view("mobile") } };
}

// Kunmadaras: a régi WordPress-oldal (kunmadarasdrift.hu) és az új oldal megfelelő aloldalai.
const kunmadarasPages = [
  comparisonPage("kunmadaras-drift/home", { hu: "Főoldal", en: "Home" }),
  comparisonPage("kunmadaras-drift/events", { hu: "Programok", en: "Events" }),
  comparisonPage("kunmadaras-drift/drivers", { hu: "Pilótáknak", en: "Drivers" }),
  comparisonPage("kunmadaras-drift/gallery", { hu: "Galéria", en: "Gallery" }),
  comparisonPage("kunmadaras-drift/contact", { hu: "Kapcsolat", en: "Contact" }),
];

export const projects: Project[] = [
  {
    slug: "kunmadaras-drift",
    title: "Kunmadaras Drift",
    year: "2026",
    type: { hu: "Weboldal + adminrendszer", en: "Website + admin system" },
    tagline: { hu: "Driftverseny-sorozat weboldala és adminja", en: "Website and admin for a drift event series" },
    summary: {
      // A keresőkben ez a projektoldal leírása is, ezért legfeljebb kb. 155 karakter.
      hu: "A régi WordPress-oldal helyére készült: a nézők gyorsan megtalálják az eseményeket, a pilóták online neveznek, a szervező programozás nélkül kezel mindent.",
      en: "Built to replace an old WordPress site: spectators quickly find the events, pilots register online, and the organizer runs everything without coding.",
    },
    role: { hu: "Tervezés és fejlesztés", en: "Design and development" },
    features: {
      hu: ["eseménynaptár", "pilótanevezés", "eredmények", "galéria", "hírlevél", "admin"],
      en: ["event calendar", "pilot registration", "results", "gallery", "newsletter", "admin"],
    },
    highlights: {
      hu: [
        "Eseménynaptár, programok, eredmények, galéria, kapcsolati űrlap és hírlevél.",
        "Online nevezés díjakkal, kategóriákkal, létszámkorláttal és határidővel; a döntésről a pilóta e-mailt kap.",
        "Egyszerű admin a szervezőnek: minden tartalom, a nevezések és a hírlevél egy helyen, statisztikával.",
        "Magyar és angol nyelv automatikus fordítással (DeepL), világos és sötét téma.",
      ],
      en: [
        "Event calendar, programs, results, gallery, contact form and newsletter.",
        "Online registration with fees, categories, capacity and deadline; pilots get the decision by e-mail.",
        "A simple admin for the organizer: all content, registrations and the newsletter in one place, with statistics.",
        "Hungarian and English with automatic translation (DeepL), light and dark theme.",
      ],
    },
    decisions: {
      hu: [
        "Biztonság: bcrypt jelszavak, JWT httpOnly sütiben CSRF-védelemmel, szerveroldali ellenőrzés és limit minden mezőn.",
        "Adatvédelem: sütimentes, névtelen statisztika; YouTube és térkép csak hozzájárulás után.",
        "Kis, 2 GB-os szerverre méretezve: WebP képek, takarékos memóriahasználat, korlát a növekvő listákon.",
        "Minőség: terhelési szimuláció a mainál jóval több adattal, egység- és Playwright E2E tesztek.",
      ],
      en: [
        "Security: bcrypt passwords, JWT in an httpOnly cookie with CSRF protection, server-side validation and limits on every field.",
        "Privacy: cookie-free anonymous statistics; YouTube and maps only after consent.",
        "Sized for a small 2 GB server: WebP images, low memory use, limits on growing lists.",
        "Quality: a load simulation with far more data than today, plus unit and Playwright E2E tests.",
      ],
    },
    tags: ["React", "TypeScript", "Tailwind CSS", "Express", "PostgreSQL"],
    status: { hu: "Funkcionálisan kész, élesítés előtt", en: "Functionally complete, launch pending" },
    image: kunmadarasPages[0].shots.desktop.after.src,
    // A régi oldal teljes, szkriptek nélküli másolata (tools/archive/build.ts), link a csúszka alatt.
    comparison: {
      pages: kunmadarasPages,
      archive: "/archivum/kunmadaras-drift/",
      note: {
        hu: "Az új oldal képei az ügyfélbemutatóról készültek, részben mintaadatokkal.",
        en: "The new site's screenshots come from the client preview, partly with demo data.",
      },
    },
    screenshots: [
      screenshot("kunmadaras-drift/admin-stats", { hu: "Statisztika: látogatók és legnézettebb oldalak", en: "Statistics: visitors and most viewed pages" }, true),
      screenshot("kunmadaras-drift/admin-registration", { hu: "Egy nevezés elfogadása vagy elutasítása", en: "Accepting or rejecting a registration" }, true),
      screenshot("kunmadaras-drift/admin-event-editor", { hu: "Esemény szerkesztése plakáttal", en: "Editing an event with its poster" }, true),
      screenshot("kunmadaras-drift/admin-results", { hu: "Eredmények kategóriánként, limitekkel", en: "Results by category, with limits" }, true),
      screenshot("kunmadaras-drift/admin-newsletter", { hu: "Hírlevél sablonból, automatikus küldéssel", en: "Newsletter from a template, with automatic sending" }, true),
      screenshot("kunmadaras-drift/admin-gallery", { hu: "Galéria versenyzőnként, fotólimittel", en: "Gallery per driver, with a photo limit" }, true),
      screenshot("kunmadaras-drift/site-programs", { hu: "Programok: a következő esemény", en: "Events: the next event" }),
      screenshot("kunmadaras-drift/site-results", { hu: "Versenyeredmények dobogóval", en: "Results with podiums" }),
      screenshot("kunmadaras-drift/site-registration", { hu: "Online nevezési űrlap", en: "Online registration form" }),
    ],
    screenshotNote: {
      hu: "A képek bemutató adatokkal készültek, a nevek kitaláltak.",
      en: "The screenshots use demo data; the names are made up.",
    },
    hasCaseStudy: true,
  },
  {
    slug: "projektkoveto",
    title: "Projektkövető",
    year: "2026",
    own: true,
    type: { hu: "Asztali program + Android-app", en: "Desktop program + Android app" },
    tagline: { hu: "Asztali program és Android-app a munkámhoz", en: "A desktop program and Android app for my work" },
    summary: {
      hu: "Ebben kezelem az ügyfélprojektjeimet az ajánlattól a karbantartásig: határidők, munkaidő, számlák és az élő oldalak figyelése egy helyen.",
      en: "I run my client projects in it, from the first offer to maintenance: deadlines, working hours, invoices and live site monitoring in one place.",
    },
    role: { hu: "Tervezés és fejlesztés", en: "Design and development" },
    features: {
      hu: ["teendők és határidők", "munkaidő", "számlák és havidíjak", "oldalfigyelő értesítéssel", "jegyzetek", "Android-app"],
      en: ["to-dos and deadlines", "working hours", "invoices and monthly fees", "site monitoring with alerts", "notes", "Android app"],
    },
    highlights: {
      hu: [
        "A szerződéses kötelezettségek és határidők maguktól megjelennek a teendők között.",
        "Összeszámolja a ráfordított időt, nyilvántartja a számlákat és a havidíjakat, és mutatja a kintlévőséget.",
        "Percenként ellenőrzi az élő oldalakat, és értesítést küld, ha valamelyik leáll vagy elmarad a napi mentése.",
        "Ugyanazok az adatok a laptopon, az asztali gépen és a telefonon, internet nélkül is.",
      ],
      en: [
        "Contract duties and deadlines show up among the to-dos by themselves.",
        "Adds up the time spent, keeps track of invoices and monthly fees, and shows what is still unpaid.",
        "Checks the live sites every minute and sends an alert when one goes down or misses its daily backup.",
        "The same data on the laptop, the desktop PC and the phone, even offline.",
      ],
    },
    decisions: {
      hu: [
        "Rust és Tauri: a Windows-program és az Android-app ugyanabból a kódból készül.",
        "Helyi SQLite-adatbázis: minden módosítás először a saját eszközre kerül, a szinkron a háttérben fut.",
        "Végponttól végpontig titkosított szinkron saját szerveren, amely a tartalmat nem tudja elolvasni.",
        "Napi titkosított biztonsági mentés, 14 napra visszamenőleg, a haviak egy évig.",
      ],
      en: [
        "Rust and Tauri: the Windows program and the Android app are built from the same code.",
        "Local SQLite database: every change is saved on the device first, syncing runs in the background.",
        "End-to-end encrypted sync on my own server, which cannot read the content.",
        "Daily encrypted backups kept for 14 days, monthly ones for a year.",
      ],
    },
    tags: ["Rust", "Tauri", "React", "TypeScript", "SQLite"],
    status: { hu: "Saját használatra készült, nem nyilvános", en: "Built for my own use, not public" },
    image: projektkovetoCover,
    screenshots: [
      screenshot("projektkoveto/app-todos", { hu: "Teendők minden projektből, határidő szerint", en: "To-dos from every project, by deadline" }),
      screenshot("projektkoveto/app-project", { hu: "Egy projekt életútja és kötelezettségei", en: "The life of a project and its obligations" }),
      screenshot("projektkoveto/app-bugs", { hu: "Hibák és kérések, javasolt elszámolással", en: "Bugs and requests, with suggested billing" }),
      screenshot("projektkoveto/app-finance", { hu: "Pénzügyek: bevétel havonta és várható befizetések", en: "Finances: monthly income and expected payments" }),
      screenshot("projektkoveto/app-monitor", { hu: "Figyelő: elérhetőség, válaszidő, napi mentés", en: "Monitor: uptime, response time, daily backup" }),
      screenshot("projektkoveto/app-notes", { hu: "Jegyzetek", en: "Notes" }),
      screenshot("projektkoveto/app-phone", { hu: "Ugyanez telefonon", en: "The same on a phone" }),
      screenshot("projektkoveto/app-light", { hu: "Világos témában", en: "In the light theme" }),
    ],
    screenshotNote: {
      hu: "A képek bemutató adatokkal készültek, az ügyfelek kitaláltak.",
      en: "The app is in Hungarian. The screenshots use demo data; the clients are made up.",
    },
    hasCaseStudy: true,
  },
];

for (const project of projects) {
  const count = project.screenshots?.length ?? 0;
  if (count > SCREENSHOT_LIMIT) throw new Error(`Legfeljebb ${SCREENSHOT_LIMIT} galériakép lehet projektenként, a(z) ${project.slug} projektnél ${count} van`);
  const pages = project.comparison?.pages.length ?? 0;
  if (pages > COMPARISON_PAGE_LIMIT) throw new Error(`Legfeljebb ${COMPARISON_PAGE_LIMIT} oldalpár lehet a csúszkán, a(z) ${project.slug} projektnél ${pages} van`);
}

// A két szekció: ügyfeleknek készült munkák és a saját használatra írt programok.
export const clientProjects = projects.filter((project) => !project.own);
export const ownProjects = projects.filter((project) => project.own);

// A saját oldallal rendelkező projektek (ezekhez készül munkak/<slug> oldal, sorrendben).
export const caseStudies = projects.filter((project) => project.hasCaseStudy);

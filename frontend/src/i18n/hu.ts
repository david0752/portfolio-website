/**
 * Magyar szövegek (alapnyelv). A típusa (Messages) kötelező az angolra is, így onnan sem maradhat ki szöveg.
 * A projektek szövegei a content/projects.ts-ben, az adatvédelmi tájékoztató a views/Adatvedelem.tsx-ben van.
 */

export const hu = {
  nav: {
    work: "Munkáim",
    about: "Rólam",
    contact: "Kapcsolat",
    cta: "Írj nekem",
    openMenu: "Menü megnyitása",
    closeMenu: "Menü bezárása",
    language: "Nyelv",
    theme: "Világos vagy sötét téma",
    // A témagomb képernyőolvasónak: mire vált.
    toLight: "Váltás világos témára",
    toDark: "Váltás sötét témára",
    home: "Főoldal",
    // Jobb alsó „vissza a tetejére” gomb (Navbar.tsx).
    backToTop: "Vissza az oldal tetejére",
    skip: "Ugrás a tartalomhoz",
    // Töltőképernyő (Layout.astro), képernyőolvasónak.
    loading: "Az oldal betöltése…",
  },
  hero: {
    role: "Szoftverfejlesztő",
    // A főcím első sora: ez a három szó váltakozik gépelős animációval (scripts/typewriter.ts).
    titleWords: ["Weboldalak", "Webes rendszerek", "Adminfelületek"],
    titleRest: "a tervtől az élesítésig.",
    lead: "Szántó Dávid vagyok, szoftverfejlesztő. React frontendet és Node.js backendet építek, biztonságosan és gyorsan, olyan adminfelülettel, amelyet programozói tudás nélkül is lehet kezelni.",
    available: "Elérhető új projektekre",
    primary: "Munkáim",
    secondary: "Kapcsolat",
  },
  // Kezdőlap „Automatizálás” szekciója (sections/Automatizalas.tsx), a Munkáim előtt: amit a fejlesztő a legjobban szeret.
  automation: {
    title: "Amit minden héten kézzel csinálsz, azt rábízhatod a gépre.",
    lead: "Megkeresem a munkádban az ismétlődő lépéseket, és olyan rendszert építek, amely elvégzi őket helyetted.",
    // Kipróbálható hét (ui/WeekPlanner.tsx): a csúszka felirata, állapota, és naponként a kézi feladat meg az, ami helyette történik.
    weekLabel: "Húzd végig a héten",
    weekStatus: (days: number, all: number) => (days === 0 ? "Most minden kézzel megy" : days === all ? "Az egész hét magától megy" : `${days} nap már magától megy`),
    // Az „e‑mail” nem törő kötőjellel (U+2011), hogy a sor ne a kötőjelnél törjön.
    week: [
      {
        name: "Hétfő",
        gain: "Több szabad idő",
        tasks: [
          { byHand: "Heti összesítő, kézzel összeadva", automated: "Kész riport a postafiókodban reggelre" },
          { byHand: "Időpontok egyeztetése telefonon", automated: "Online foglalás, emlékeztetővel" },
        ],
      },
      {
        name: "Kedd",
        gain: "Kevesebb hiba",
        tasks: [
          { byHand: "Rendelések kimásolása táblázatba", automated: "Az adat magától a helyére kerül" },
          { byHand: "Ugyanaz a válasz, megint", automated: "Sablonból készülő levelek" },
        ],
      },
      {
        name: "Szerda",
        gain: "Azonnali válasz",
        tasks: [
          { byHand: "Ajánlatok összeállítása egyenként", automated: "Kész PDF egy kattintással" },
          { byHand: "Időpontok egyeztetése e‑mailben", automated: "Automatikus visszaigazolás" },
        ],
      },
      {
        name: "Csütörtök",
        gain: "Több szabad idő",
        tasks: [
          { byHand: "Ugyanaz az adat több helyen, külön frissítve", automated: "Egy helyen módosítod, mindenhol frissül" },
          { byHand: "Ugyanaz a válasz, megint", automated: "Sablonból készülő levelek" },
        ],
      },
      {
        name: "Péntek",
        gain: "Kevesebb hiba",
        tasks: [
          { byHand: "Igazolások kiállítása egyenként", automated: "Kész PDF a meglévő adatokból" },
          { byHand: "Űrlapok kimásolása táblázatba", automated: "Az adat magától a helyére kerül" },
        ],
      },
    ],
    ctaLead: "Van egy feladatod, amit legszívesebben letennél?",
    cta: "Írd meg, mit automatizálnál",
  },
  work: {
    title: "Projektjeim",
    lead: "Ügyfeleknek épített weboldalak és webes rendszerek.",
    caseStudySoon: "Részletek hamarosan",
    caseStudy: "Esettanulmány",
    // A projektkártya linkje a projektoldalra (ui/ProjectCard.tsx).
    details: "Részletek",
    screenshotSoon: "Képernyőkép hamarosan",
    features: "Funkciók",
    // Projektoldal (views/CaseStudy.tsx)
    allWork: "Összes munka",
    highlights: "Kiemelt funkciók",
    decisions: "Technikai döntések",
    stack: "Technológiák",
    live: "Élő oldal",
    source: "Forráskód",
    next: "Következő projekt",
    discuss: "Beszéljük meg a projekted",
    // Előtte / utána csúszka egy felújított oldal projektoldalán (ui/BeforeAfter.tsx).
    compare: "Előtte és utána",
    compareView: "Nézet",
    comparePages: "Oldal",
    compareHint: "Húzd a csúszkát",
    compareSlider: "Előtte és utána: mennyi látszik az új oldalból",
    desktop: "Asztali",
    mobile: "Mobil",
    before: "Előtte",
    after: "Utána",
    // Az oldalpár képeinek alt szövege (a lapváltó felirata és a nézet alapján).
    beforeAlt: (page: string, view: "desktop" | "mobile") => `Régi oldal – ${page}, ${view === "desktop" ? "asztali" : "telefonos"} nézet`,
    afterAlt: (page: string, view: "desktop" | "mobile") => `Új oldal – ${page}, ${view === "desktop" ? "asztali" : "telefonos"} nézet`,
    // Link a csúszka alatt a régi oldal statikus archív másolatára (public/archivum/...).
    archive: "A régi oldal teljes archív másolata",
    // A szekció címe melletti link a „Minden projektem” oldalra; csak akkor látszik, ha nem fér ki minden (darabszámmal).
    allLink: "Minden munkám",
    // Projektoldal galériája (ui/Gallery.tsx): a blokk címe, a két csoport (az admin mindig elöl; csoportcím csak akkor van, ha mindkettő van) és a nagyító ablak gombjai.
    screenshots: "Képernyőképek",
    shotsAdmin: "Admin felület",
    shotsSite: "Nyilvános oldal",
    shotClose: "Bezárás",
    shotPrev: "Előző kép",
    shotNext: "Következő kép",
    zoomIn: "Nagyítás",
    zoomOut: "Kicsinyítés",
  },
  // Kezdőlap „Saját használatra” szekciója (sections/SajatProgramok.tsx) és ugyanez a csoport a Minden projektem oldalon.
  own: {
    title: "Saját használatra",
    lead: "Programok, amelyeket magamnak írtam, hogy kevesebb legyen a kézi munka.",
    allLink: "Minden saját program",
    featuresTitle: "Mit tud?",
  },
  // „Minden projektem” oldal (/munkak/, views/MindenProjekt.tsx).
  projects: {
    title: "Minden projektem",
    clients: "Ügyfeleknek",
    lead: "Az ügyfeleknek készült weboldalaim és rendszereim, utána a programok, amelyeket magamnak írtam.",
  },
  about: {
    // A szekció címe a fejlesztő fő mondata (a bemutatkozásából), nagy méretben.
    title: "Bonyolult adminisztrációból pár kattintás.",
    // A bemutatkozás bekezdései (a fejlesztő saját szavaiból; a cím mondata itt nem ismétlődik).
    intro: [
      "Szántó Dávid vagyok, Tiszasasról. A fejlesztésben az automatizálás vonz a legjobban: olyan megoldásokat szeretek építeni, amelyek leegyszerűsítik mások munkáját.",
      "Motivál a problémák megoldása, és nyitottan, kíváncsian fordulok az új lehetőségek felé.",
    ],
    // Egy jelentkezés tíz kézi lépése (Rolam.tsx), mellette ugyanez a kipróbálható mini adminban (ui/ApprovalDemo.tsx).
    stepsTitle: "Egy jelentkezés kézzel: tíz lépés",
    steps: [
      "Megnyitod a levelet",
      "Kimásolod a nevet",
      "Kimásolod a telefonszámot",
      "Beírod a táblázatba",
      "Megszámolod, van-e még hely",
      "Kikeresed a díjat",
      "Megírod a választ",
      "Bemásolod az utalási adatokat",
      "Elküldöd",
      "Feljegyzed, hogy elküldted",
    ],
    demo: {
      title: "Ugyanez egy jó adminban: két kattintás",
      applicant: "Gipsz Jakab jelentkezése",
      places: (free: number, all: number) => `${free} szabad hely a ${all}-ből`,
      details: "Név, telefonszám, kategória és díj a helyén, mert a jelentkező maga töltötte ki.",
      accept: "Elfogadom",
      reject: "Elutasítom",
      again: "Újra",
      result: {
        waiting: "Megnyitod, eldöntöd, a többit a rendszer intézi.",
        accepted: "Kész. A visszaigazolás az utalási adatokkal már el is ment, a létszám frissült.",
        rejected: "Kész. A jelentkező levelet kapott a döntésről, a hely szabad maradt.",
      },
      note: "Mintaadatok. Próbáld ki a gombokat.",
    },
    // A sorrend egyezik a Rolam.tsx ikonjaival (kód, pajzs, kijelzők).
    values: [
      { title: "Tiszta kód", text: "Rendezett, érthető, felesleges bonyolítás nélkül." },
      { title: "Biztonság", text: "Vigyáz a látogatók adataira, felesleges követés nélkül." },
      { title: "Minden képernyőn", text: "Telefonon ugyanolyan jól működik, mint laptopon." },
    ],
  },
  stack: {
    title: "Amivel dolgozom",
    groups: {
      languages: "Nyelvek",
      frontend: "Frontend",
      backend: "Backend",
      ops: "Adatbázis és üzemeltetés",
      tools: "Eszközök és tesztelés",
      ai: "AI",
    },
  },
  contact: {
    title: "Van egy projekted?",
    lead: "Írd meg röviden, miben segíthetek. Általában egy-két munkanapon belül válaszolok.",
    emailLabel: "E-mail",
    phoneLabel: "Telefon",
    // Másolás gomb a cím mellett (scripts/copy.ts).
    copy: "Másolás",
    copied: "Másolva",
    profilesLabel: "Profilok",
    form: {
      topic: "Miben segíthetek?",
      topicPlaceholder: "Válassz témát",
      topicRequired: "Válaszd ki, milyen ügyben írsz.",
      // A kulcsok a backend utils/validation.ts CONTACT_TOPICS azonosítói.
      topics: {
        "new-site": "Új weboldal",
        "existing-site": "Meglévő oldal fejlesztése, javítása",
        "web-app": "Webes alkalmazás, adminrendszer",
        "site-bug": "Hibát találtam ezen az oldalon",
        other: "Egyéb",
      },
      name: "Név",
      email: "E-mail-cím",
      message: "Üzenet",
      messagePlaceholder: "Milyen oldalt szeretnél, és mire lenne szükséged?",
      submit: "Üzenet küldése",
      sending: "Küldés…",
      success: "Köszönöm, megkaptam az üzenetedet! Hamarosan válaszolok.",
      genericError: "Nem sikerült elküldeni az üzenetet. Próbáld újra később, vagy írj e-mailt.",
      privacyBefore: "Az üzenet elküldésével elfogadod az ",
      privacyLink: "adatvédelmi tájékoztatót",
      privacyAfter: ".",
    },
  },
  footer: {
    rights: "Minden jog fenntartva.",
    privacy: "Adatvédelem",
  },
  notFound: {
    title: "Ez az oldal nem található",
    lead: "Lehet, hogy elírás van a címben, vagy az oldal már nem létezik.",
    back: "Vissza a kezdőlapra",
  },
  // Keresőknek és megosztott linkeknek (meta description), oldalanként.
  descriptions: {
    home: "Szántó Dávid szoftverfejlesztő: weboldalak és webes rendszerek a tervtől az élesítésig, React és Node.js alapon, könnyen kezelhető adminfelülettel.",
    privacy: "Hogyan kezelem a kapcsolati űrlapon megadott adatokat.",
    projects: "Szántó Dávid összes projektje: ügyfeleknek készült weboldalak és saját használatú programok, képernyőképekkel és technikai döntésekkel.",
  },
  pageTitles: {
    // Legfeljebb kb. 60 karakter, különben a Google levágja.
    home: "Szántó Dávid – Szoftverfejlesztő | Weboldalak, webrendszerek",
    privacy: "Adatvédelmi tájékoztató – Szántó Dávid",
    projects: "Minden projektem – Szántó Dávid",
    notFound: "Az oldal nem található – Szántó Dávid",
  },
};

export type Messages = typeof hu;

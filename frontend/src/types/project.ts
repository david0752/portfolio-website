// Egy portfólióprojekt adatai (content/projects.ts). A szövegek nyelvenként. A kezdőlap kártyája és a projekt saját
// oldala (views/Projekt.astro) is ebből épül.
import type { Lang } from "../i18n/index.ts";

export interface Project {
  slug: string;
  title: string;
  year: string;
  type: Record<Lang, string>;
  // Egysoros alcím: a kártya alján és a projektoldal címe alatt.
  tagline: Record<Lang, string>;
  // Két-három mondatos leírás a projektoldal tetején, saját programnál a kezdőlapon is (és az llms.txt-ben).
  summary: Record<Lang, string>;
  // Mi volt a fejlesztő szerepe (pl. „Tervezés és fejlesztés”).
  role: Record<Lang, string>;
  // Fő funkciók röviden: saját programnál a kezdőlapi kártya mellett állnak; a kártya és a projektoldal is ezt listázza,
  // amíg nincs képernyőkép.
  features: Record<Lang, string[]>;
  // Projektoldal: kiemelt funkciók és technikai döntések, pontokba szedve.
  highlights: Record<Lang, string[]>;
  decisions: Record<Lang, string[]>;
  tags: string[];
  // Az élő oldal címe, ha már elérhető; ha nincs, a status szövege látszik helyette.
  url?: string;
  status?: Record<Lang, string>;
  // A projekt nyilvános GitHub-repója („Forráskód” gomb a projektoldalon). Csak nyilvános repó kerülhet ide,
  // különben a látogató 404-et kap; ha nincs, a gomb nem jelenik meg.
  repo?: string;
  // Képernyőkép (src/assets/projects/<slug>/); amíg nincs, terminálpanel jelenik meg helyette.
  image?: string;
  // Felújított oldalnál: a régi és az új oldal képernyőképei oldalpáronként (pl. Főoldal, Programok), asztali és mobil
  // nézetben. Ha van, a projektoldal tetején az előtte / utána csúszka áll a projektkép helyett (ui/BeforeAfter.tsx).
  comparison?: Comparison;
  // Képernyőképek a projektoldal galériájához (ui/Gallery.tsx), legfeljebb SCREENSHOT_LIMIT. A nem nyilvános (admin)
  // felület képei mindig elöl állnak, mert azokat a látogató máshol nem láthatja.
  screenshots?: Screenshot[];
  // Rövid megjegyzés a galéria címe alatt (pl. hogy az admin képeken mintaadatok vannak).
  screenshotNote?: Record<Lang, string>;
  // Saját használatra írt program, nem ügyfélmunka: a kezdőlapon és a Minden projektem oldalon külön szekcióban áll.
  own?: boolean;
  // Kiemelt: a kezdőlapon ez látszik, ha a szekciójában 4-nél több projekt van (utils/featured.ts, legfeljebb 4).
  featured?: boolean;
  // Van-e saját projektoldal (a kártya csak akkor link, és csak akkor készül oldal).
  hasCaseStudy: boolean;
}

export type ComparisonView = "desktop" | "mobile";

// Egy képernyőkép: a src a tartalék, a srcSet a méretváltozatok (szélességgel, pl. „… 1200w, … 2400w”).
export interface ComparisonShot {
  src: string;
  srcSet?: string;
}

// Egy oldalpár: a régi oldal egy aloldala és az új oldal megfelelője, a lapváltó felirata nyelvenként.
export interface ComparisonPage {
  label: Record<Lang, string>;
  shots: Record<ComparisonView, { before: ComparisonShot; after: ComparisonShot }>;
}

export interface Comparison {
  // Legfeljebb COMPARISON_PAGE_LIMIT pár (content/projects.ts); az első a kezdőlap.
  pages: ComparisonPage[];
  // A régi oldal statikus archív másolatának címe (public/archivum/...), link a csúszka alatt.
  archive?: string;
  // Halvány megjegyzés a csúszka alatt (pl. hogy az új oldal képein mintaadatok vannak).
  note?: Record<Lang, string>;
}

// Egy galériakép: felirat nyelvenként (ez az alt szöveg is), és hogy az admin (nem nyilvános) felületről való-e.
export interface Screenshot extends ComparisonShot {
  caption: Record<Lang, string>;
  admin?: boolean;
}

/**
 * Felső navigáció. Nagy képernyőn három rész: balra a logó (kezdőlap link), középen egy lebegő „pirula” a
 * Főoldal linkkel és a kezdőlap blokkjaira mutató horgonyokkal (az éppen látható blokk kiemelve), jobbra
 * témaváltó, nyelvválasztó és „Írj nekem” link. Mobilon (lg alatt) hamburger menü, teljes szélességű panellel.
 * Ide tartozik a jobb alsó „vissza a tetejére” gomb is (egy képernyőnyi görgetés után jelenik meg), mert ugyanazt
 * a görgetésfigyelőt használja.
 * React-sziget (client:load a Layout.astro-ban). A nyelvváltó sima link ugyanannak az oldalnak a másik
 * nyelvű változatára (alternates: az Astro oldal adja át).
 */

import { useEffect, useState, type MouseEvent } from "react";

import { LANGUAGES, messages, paths, type Lang } from "../../i18n/index.ts";
import { OWNER } from "../../content/site.ts";
import { toggleTheme } from "../../utils/theme.ts";
import { buttonPrimary } from "../ui/Button.tsx";
import { Logo } from "../ui/Logo.tsx";

interface Props {
  lang: Lang;
  alternates: Record<Lang, string>;
}

// Szándékosan kevés pont, hogy a sáv letisztult maradjon (a fejlesztő kérése, 2026-11-17).
const SECTIONS = ["munkak", "rolam", "kapcsolat"] as const;
type SectionId = (typeof SECTIONS)[number];
// Blokkok, amelyeknek nincs saját menüpontjuk: egy másik pont alá tartoznak, ott az a pont kap kiemelést.
const PARENT: Record<string, SectionId> = {
  automatizalas: "munkak",
  sajat: "munkak",
  stack: "rolam",
};

export function Navbar({ lang, alternates }: Props) {
  const t = messages(lang);
  const home = paths(lang).home;
  const [scrolled, setScrolled] = useState(false);
  // Legalább egy képernyőnyit lejjebb görgetett: ekkor jelenik meg a „vissza a tetejére” gomb.
  const [farDown, setFarDown] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      setFarDown(window.scrollY > window.innerHeight);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Melyik blokk van éppen a képernyő közepén: az kap kiemelést a menüben (csak a kezdőlapon vannak ilyen blokkok).
  useEffect(() => {
    const sections = [...SECTIONS, ...Object.keys(PARENT)].map((id) => document.getElementById(id)).filter((el) => el !== null);
    if (sections.length === 0) return;

    // A sávban lévő blokkok halmaza: így nem számít, milyen sorrendben jön a belépő és a kilépő blokk eseménye.
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const [id] = visible;
        setActive(id === undefined ? null : (PARENT[id] ?? (id as SectionId)));
      },
      // Egy vékony sáv a képernyő közepén: mindig legfeljebb egy blokk metszi.
      { rootMargin: "-45% 0px -55% 0px" },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const labels: Record<SectionId, string> = {
    munkak: t.nav.work,
    rolam: t.nav.about,
    kapcsolat: t.nav.contact,
  };

  // A kezdőlapon a Főoldal link és a logó nem tölti újra az oldalt, hanem a tetejére görget; más oldalon sima link.
  const goHome = (event: MouseEvent) => {
    if (window.location.pathname !== home) return;
    event.preventDefault();
    setOpen(false);
    window.scrollTo({ top: 0 });
    history.replaceState(null, "", home);
  };

  // A Főoldal menüpont akkor kiemelt, ha a kezdőlap tetején (a heróban) vagyunk, és egyik blokk sem aktív.
  const [onHomeTop, setOnHomeTop] = useState(false);
  useEffect(() => {
    setOnHomeTop(window.location.pathname === home && !farDown && active === null);
  }, [home, farDown, active]);

  const languageSwitch = (
    <div role="group" aria-label={t.nav.language} className="flex rounded-full border border-line bg-page/70 p-0.5 font-mono text-xs backdrop-blur-md">
      {LANGUAGES.map((item) => (
        <a
          key={item.code}
          href={alternates[item.code]}
          hrefLang={item.code}
          lang={item.code}
          aria-current={lang === item.code ? "page" : undefined}
          title={item.name}
          className={`rounded-full px-2.5 py-1.5 transition-colors ${
            lang === item.code ? "bg-card-hi text-ink" : "text-muted lg:hover:text-ink"
          }`}
        >
          {item.short}
        </a>
      ))}
    </div>
  );

  // Témaváltó: az ikont és a nevét a CSS választja (light:), így a hidratálás előtt is a helyes látszik.
  const themeToggle = (
    <button
      type="button"
      onClick={toggleTheme}
      title={t.nav.theme}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-page/70 text-body backdrop-blur-md transition-colors lg:hover:border-accent lg:hover:text-ink"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <g className="light:hidden">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
        </g>
        <path className="hidden light:block" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
      </svg>
      <span className="sr-only light:hidden">{t.nav.toLight}</span>
      <span className="sr-only hidden light:block">{t.nav.toDark}</span>
    </button>
  );

  return (
    <>
    <header
      // Nagy képernyőn az oldal tetején átlátszó a sáv (csak a középső pirula látszik), görgetés után hátteret
      // kap, hogy a logó és a nyelvváltó ne lógjon a tartalom fölé.
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled || open
          ? "border-line bg-page/85 backdrop-blur-md"
          : "border-transparent bg-page/60 backdrop-blur-md lg:bg-transparent lg:backdrop-blur-none"
      }`}
    >
      {/* Nagy képernyőn három oszlop: a pirula középen, amíg elfér; a szélső oszlopok nem lehetnek keskenyebbek a
          tartalmuknál (logó, nyelvváltó + gomb), így szűk helyen a pirula inkább kicsit elcsúszik, de sosem ér hozzájuk. */}
      <nav className="mx-auto grid h-16 max-w-280 grid-cols-[1fr_auto] items-center px-5 md:px-8 lg:h-20 lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] lg:gap-x-6 xl:px-0">
        {/* A kezdőlapon a logó nem tölti újra az oldalt, hanem simán a tetejére görget (mint a menüpontok). */}
        <a
          href={home}
          aria-label={`${OWNER.name[lang]} – ${t.nav.home}`}
          className="justify-self-start"
          onClick={goHome}
        >
          <Logo lang={lang} />
        </a>

        {/* Középső pirula: görgetés után kap erősebb hátteret, hogy a tartalom fölött is olvasható legyen. */}
        <ul
          className={`hidden items-center gap-1 rounded-full border p-1.5 text-[0.9375rem] backdrop-blur-md transition-colors duration-200 lg:flex ${
            scrolled ? "border-line bg-page/85" : "border-line/70 bg-page/50"
          }`}
        >
          <li>
            <a
              href={home}
              onClick={goHome}
              aria-current={onHomeTop ? "true" : undefined}
              className={`block rounded-full px-3 py-2 transition-colors duration-200 ${
                onHomeTop ? "bg-card-hi text-ink" : "text-body hover:text-ink"
              }`}
            >
              {t.nav.home}
            </a>
          </li>
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`${home}#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={`block rounded-full px-3 py-2 transition-colors duration-200 ${
                  active === id ? "bg-card-hi text-ink" : "text-body hover:text-ink"
                }`}
              >
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 justify-self-end lg:flex">
          {themeToggle}
          {languageSwitch}
          <a
            href={`${home}#kapcsolat`}
            // 1024–1279 px között nem fér el a Főoldal menüpont mellett; ott a menü „Kapcsolat” pontja helyettesíti.
            className="group hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-page/70 px-4 py-2 text-sm font-medium text-ink backdrop-blur-md transition-colors hover:border-accent hover:text-accent xl:inline-flex"
          >
            {t.nav.cta}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </a>
        </div>

        <button
          type="button"
          className="-mr-2 flex h-10 w-10 items-center justify-center justify-self-end rounded-lg text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          onClick={() => setOpen((value) => !value)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line px-5 pt-4 pb-8 md:px-8 lg:hidden">
          <ul className="flex flex-col">
            <li>
              <a href={home} onClick={goHome} className="block border-b border-line py-4 text-center text-lg text-ink">
                {t.nav.home}
              </a>
            </li>
            {SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`${home}#${id}`}
                  onClick={() => setOpen(false)}
                  className="block border-b border-line py-4 text-center text-lg text-ink"
                >
                  {labels[id]}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col items-center gap-5">
            <div className="flex items-center gap-3">
              {languageSwitch}
              {themeToggle}
            </div>
            <a href={`${home}#kapcsolat`} onClick={() => setOpen(false)} className={`${buttonPrimary} w-full`}>
              {t.nav.cta}
            </a>
          </div>
        </div>
      )}

    </header>

    {/* Vissza a tetejére: jobb alul, csak lejjebb görgetve látszik (rejtve a billentyűzetes bejárásból is).
        A headeren kívül van, mert annak backdrop-filtere miatt a fixed pozíció a headerhez igazodna. */}
    <button
      type="button"
      aria-label={t.nav.backToTop}
      title={t.nav.backToTop}
      onClick={() => window.scrollTo({ top: 0 })}
      className={`fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card/90 text-ink shadow-lg backdrop-blur-md transition-[opacity,transform,visibility,border-color,color] duration-300 motion-reduce:transition-none md:right-8 md:bottom-8 lg:hover:border-accent lg:hover:text-accent ${
        farDown ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0"
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
    </>
  );
}

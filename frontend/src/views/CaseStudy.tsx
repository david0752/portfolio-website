/**
 * Egy projekt saját oldala (munkak/<slug>, en/work/<slug>): vissza link, cím, alcím, szerep és év, leírás,
 * élő oldal gomb (vagy az állapota, ha még nincs élesben) és a forráskód gomb (ha van nyilvános repó), mellette a projekt
 * látványa. Felújított oldalnál (project.comparison) a cím alatt teljes szélességben az előtte / utána csúszka áll, és a
 * leírás meg a gombok alá kerülnek. Ezek alatt a kiemelt funkciók és a technikai döntések két oszlopban, a képernyőképek
 * galériája (ha van; admin képek elöl), a stack logós címkékkel, végül a következő projekt és a kapcsolatfelvétel. Statikus HTML (Astro), a görgetési beúszás a data-reveal elemeken fut.
 */

import type { CSSProperties, ReactNode } from "react";

import { messages, paths, type Lang } from "../i18n/index.ts";
import type { Project } from "../types/project.ts";
import { buttonPrimary, buttonSecondary } from "../components/ui/Button.tsx";
import { ProjectVisual } from "../components/ui/ProjectVisual.tsx";
import { ICONS } from "../components/ui/SocialLinks.tsx";
import { TechChip } from "../components/ui/TechChip.tsx";

interface Props {
  project: Project;
  lang: Lang;
  // A sorban következő projekt; ha csak egy projekt van, nincs.
  next?: Project;
  // Felújított oldalnál az előtte / utána csúszka (ui/BeforeAfter.tsx); szigetként az Astro oldal adja be.
  children?: ReactNode;
  // A képernyőképek galériája (ui/Gallery.tsx); az Astro oldal adja be szigetként, a „gallery” nevű slotban.
  gallery?: ReactNode;
}

// Egy blokk címe a projektoldalon.
function BlockTitle({ children }: { children: string }) {
  return <h2 className="text-xl font-semibold tracking-[-0.01em] md:text-2xl">{children}</h2>;
}

// Felsorolás a kiemelt funkciókhoz és a technikai döntésekhez.
function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 list-disc space-y-3 pl-5 marker:text-accent md:mt-6 md:space-y-4">
      {items.map((item) => (
        <li key={item} className="pl-1 text-[0.9375rem] leading-relaxed md:text-[1.0625rem]">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function CaseStudy({ project, lang, next, children, gallery }: Props) {
  const t = messages(lang);
  const home = paths(lang).home;
  // A felső vissza link a kezdőlapnak abba a szekciójába visz, ahol a projekt kártyája áll.
  const list = { href: `${home}#munkak`, label: t.work.allWork };
  const back = project.own ? { href: `${home}#sajat`, label: t.own.title } : list;
  // Az utolsó projekt alján: ügyfélmunkáról a többi munkához, saját programról az összes projekthez.
  const end = project.own ? { href: paths(lang).projects, label: t.projects.title } : list;

  // Cím, alcím, szerep és év: mindkét elrendezés teteje.
  const title = (
    <>
      {/* Telefonon kisebb betűk: a cím a kezdőlap szekciócímeihez, a szöveg a kártyákhoz igazodik. */}
      <h1 className="text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] md:text-[clamp(2.5rem,3vw+1rem,3.75rem)] md:leading-[1.05]">
        {project.title}
      </h1>
      <p className="mt-3 text-lg text-body md:mt-4 md:text-xl">{project.tagline[lang]}</p>
      <p className="mt-2 text-sm text-muted">
        {project.role[lang]}, {project.year}
      </p>
    </>
  );

  // Leírás és gombok: a projektkép mellett, vagy felújított oldalnál az összehasonlítás alatt.
  const intro = (
    <>
      <p className="mt-5 max-w-[60ch] text-[0.9375rem] leading-relaxed md:mt-6 md:text-[1.0625rem]">{project.summary[lang]}</p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
        {project.url ? (
          <a href={project.url} target="_blank" rel="noopener noreferrer" className={buttonPrimary}>
            {t.work.live}
            <span aria-hidden="true">↗</span>
          </a>
        ) : (
          project.status && (
            <p className="inline-flex items-center gap-3 text-sm text-body">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
              {project.status[lang]}
            </p>
          )
        )}
        {project.repo && (
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
            <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              {ICONS.github}
            </svg>
            {t.work.source}
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </>
  );

  return (
    <article className="mx-auto max-w-280 px-5 pt-10 pb-24 md:px-8 md:pt-14 xl:px-0">
      <a href={back.href} className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink">
        <span aria-hidden="true">←</span>
        {back.label}
      </a>

      {project.comparison ? (
        <>
          {/* Felújított oldal: a cím alatt teljes szélességben az előtte / utána csúszka, utána a leírás. */}
          <header className="mt-10">
            {title}
          </header>
          <section data-reveal className="mt-10 md:mt-12">
            <BlockTitle>{t.work.compare}</BlockTitle>
            <div className="mt-5">{children}</div>
          </section>
          <div className="mt-6 md:mt-8">{intro}</div>
        </>
      ) : (
        <header className="mt-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            {title}
            {intro}
          </div>

          <div data-reveal className="aspect-16/10 overflow-hidden rounded-[14px] border border-line lg:col-span-6">
            <ProjectVisual project={project} lang={lang} alt={project.title} />
          </div>
        </header>
      )}

      <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-2 md:gap-16 lg:mt-28">
        <section data-reveal>
          <BlockTitle>{t.work.highlights}</BlockTitle>
          <Points items={project.highlights[lang]} />
        </section>
        <section data-reveal style={{ "--i": 1 } as CSSProperties}>
          <BlockTitle>{t.work.decisions}</BlockTitle>
          <Points items={project.decisions[lang]} />
        </section>
      </div>

      {gallery && (
        <section className="mt-20">
          {/* A beúszás csak a címen és a sziget csoportjain van, a nagyító ablak így nem kerül mozgó blokkba. */}
          <div data-reveal>
            <BlockTitle>{t.work.screenshots}</BlockTitle>
            {project.screenshotNote && <p className="mt-2 text-sm text-muted">{project.screenshotNote[lang]}</p>}
          </div>
          <div className="mt-6 md:mt-8">{gallery}</div>
        </section>
      )}

      <section data-reveal className="mt-20">
        <BlockTitle>{t.work.stack}</BlockTitle>
        <ul className="mt-6 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <TechChip key={tag} name={tag} />
          ))}
        </ul>
      </section>

      <footer className="mt-20 flex flex-col-reverse gap-10 sm:flex-row sm:items-center sm:justify-between">
        <a href={`${home}#kapcsolat`} className={buttonSecondary}>
          {t.work.discuss}
        </a>
        {next ? (
          <a href={paths(lang).project(next.slug)} className="group text-right sm:ml-auto">
            <span className="block text-sm text-muted">{t.work.next}</span>
            <span className="mt-1 inline-flex items-center gap-2 text-lg font-semibold text-ink transition-colors group-hover:text-accent">
              {next.title}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </span>
          </a>
        ) : (
          <a href={end.href} className={`${buttonPrimary} sm:ml-auto`}>
            {end.label}
          </a>
        )}
      </footer>
    </article>
  );
}

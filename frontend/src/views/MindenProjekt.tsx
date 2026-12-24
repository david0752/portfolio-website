/**
 * „Minden projektem” oldal (/munkak/, /en/work/): vissza link a kezdőlapra, cím, bevezető, majd az összes projekt a
 * kezdőlap projektkártyáival: elöl az ügyfélmunkák, alattuk a saját használatra írt programok. A kezdőlapon mindkettőből
 * legfeljebb 4 látszik (utils/featured.ts).
 * Statikus HTML (Astro), a görgetési beúszás a data-reveal elemeken fut.
 */

import type { CSSProperties } from "react";

import { ProjectCard } from "../components/ui/ProjectCard.tsx";
import { messages, paths, type Lang } from "../i18n/index.ts";
import type { Project } from "../types/project.ts";

interface Props {
  lang: Lang;
  clients: Project[];
  own: Project[];
}

function CardGrid({ projects, lang }: { projects: Project[]; lang: Lang }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {projects.map((project, index) => (
        <li key={project.slug} data-reveal style={{ "--i": index % 2 } as CSSProperties}>
          <ProjectCard project={project} lang={lang} />
        </li>
      ))}
    </ul>
  );
}

export function MindenProjekt({ lang, clients, own }: Props) {
  const t = messages(lang);

  return (
    <article className="mx-auto max-w-280 px-5 pt-10 pb-24 md:px-8 md:pt-14 xl:px-0">
      <a href={paths(lang).home} className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink">
        <span aria-hidden="true">←</span>
        {t.nav.home}
      </a>

      <header className="mt-10 max-w-2xl">
        <h1 className="text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] md:text-[clamp(2.5rem,3vw+1rem,3.75rem)] md:leading-[1.05]">
          {t.projects.title}
        </h1>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-body md:mt-5 md:text-[1.0625rem]">{t.projects.lead}</p>
      </header>

      <section id="munkaim" className="mt-12 scroll-mt-28 md:mt-16">
        <h2 className="mb-6 text-2xl font-semibold tracking-[-0.02em]">{t.projects.clients}</h2>
        <CardGrid projects={clients} lang={lang} />
      </section>
      <section id="sajat" className="mt-16 scroll-mt-28 md:mt-20">
        <h2 className="mb-6 text-2xl font-semibold tracking-[-0.02em]">{t.own.title}</h2>
        <CardGrid projects={own} lang={lang} />
      </section>
    </article>
  );
}

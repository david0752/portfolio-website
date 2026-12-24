/**
 * Kezdőlap „Saját használatra” blokkja a Munkák után: a programok, amelyeket a fejlesztő magának írt. Ugyanaz a
 * projektkártya, mint az ügyfélmunkáknál, mellette a leírás és a fő funkciók (telefonon és tableten a kártya alatt).
 * A programlistát a views/Kezdolap.astro adja át (legfeljebb 4, utils/featured.ts); ha több van (total), a cím mellett link
 * vezet a Minden projektem oldal ugyanezen csoportjához.
 */

import type { CSSProperties } from "react";

import { ProjectCard } from "../components/ui/ProjectCard.tsx";
import { SectionHeading } from "../components/ui/SectionHeading.tsx";
import { messages, paths, type Lang } from "../i18n/index.ts";
import type { Project } from "../types/project.ts";

export function SajatProgramok({ lang, projects, total }: { lang: Lang; projects: Project[]; total: number }) {
  const t = messages(lang).own;
  const more = total > projects.length ? { href: `${paths(lang).projects}#sajat`, label: `${t.allLink} (${total})` } : undefined;

  return (
    <section id="sajat" className="scroll-mt-28">
      <div className="mx-auto max-w-280 px-5 pb-18 md:px-8 md:pb-24 xl:px-0">
        <SectionHeading title={t.title} lead={t.lead} more={more} />

        <ul className="mt-10 space-y-14 lg:space-y-16">
          {projects.map((project) => (
            <li key={project.slug} className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div data-reveal className="lg:col-span-7">
                <ProjectCard project={project} lang={lang} />
              </div>
              <div data-reveal style={{ "--i": 1 } as CSSProperties} className="lg:col-span-5">
                <p className="leading-relaxed">{project.summary[lang]}</p>
                <h4 className="mt-7 font-semibold text-ink">{t.featuresTitle}</h4>
                <ul className="mt-3 grid list-disc gap-x-8 gap-y-2 pl-5 marker:text-accent sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {project.features[lang].map((feature) => (
                    <li key={feature} className="leading-snug first-letter:uppercase">
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

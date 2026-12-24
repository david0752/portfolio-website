/**
 * Kezdőlap „Automatizálás” blokkja a Munkáim előtt: amit a fejlesztő a legjobban szeret csinálni.
 * Cím és bevezető, alatta a kipróbálható hét (ui/WeekPlanner.tsx; React-sziget, ezért az Astro oldal adja be
 * children-ként), a végén link a kapcsolati űrlapra.
 */

import type { ReactNode } from "react";

import { SectionHeading } from "../components/ui/SectionHeading.tsx";
import { messages, type Lang } from "../i18n/index.ts";

export function Automatizalas({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = messages(lang).automation;

  return (
    <section id="automatizalas" className="border-t border-line bg-band">
      <div className="mx-auto max-w-280 px-5 py-18 md:px-8 md:py-24 xl:px-0">
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={t.eyebrow} title={t.title} />
          </div>
          <p data-reveal className="lg:col-span-5">
            {t.lead}
          </p>
        </div>

        {children}

        <p data-reveal className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-body">
          {t.ctaLead}
          {/* Csak a szöveg kap aláhúzást (a nyíl nem), különben a köztük lévő rés aláhúzatlan foltként látszik. */}
          <a href="#kapcsolat" className="group inline-flex items-center gap-2 font-medium text-accent">
            <span className="underline-offset-4 lg:group-hover:underline">{t.cta}</span>
            <span aria-hidden="true" className="transition-transform lg:group-hover:translate-x-0.5">
              →
            </span>
          </a>
        </p>
      </div>
    </section>
  );
}

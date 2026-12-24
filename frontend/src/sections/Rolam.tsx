/**
 * Kezdőlap „Rólam” blokkja: cím és bemutatkozás, alatta ugyanaz a munka kétféleképpen: balra egy jelentkezés tíz kézi
 * lépése papírcetliken, jobbra ugyanez egy kipróbálható mini adminban (ui/ApprovalDemo.tsx; React-sziget, ezért az Astro
 * oldal adja be children-ként). Alul a három elv ikonnal. Telefonon minden egymás alatt.
 */

import type { CSSProperties, ReactNode } from "react";

import { SectionHeading } from "../components/ui/SectionHeading.tsx";
import { messages, type Lang } from "../i18n/index.ts";

// Az elvek ikonjai a values sorrendjében (kód, pajzs, kijelzők).
const ICONS: ReactNode[] = [
  <path key="code" d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  <path key="shield" d="M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.700-8-4.500-8-9V6z" />,
  <g key="screens">
    <rect x="3" y="4" width="13" height="10" rx="1.5" />
    <rect x="15" y="9" width="6" height="11" rx="1.5" />
    <path d="M7 18h5" />
  </g>,
];

// A cetlik dőlése fokban, a steps sorrendjében: enyhe, hogy a szöveg jól olvasható maradjon.
const TILTS = [-0.9, 0.6, -0.4, 1, -0.7, 0.5, -1, 0.8, -0.4, 0.7];

export function Rolam({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = messages(lang).about;

  return (
    <section id="rolam" className="border-t border-line bg-band">
      <div className="mx-auto max-w-280 px-5 py-18 md:px-8 md:py-24 xl:px-0">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow={t.eyebrow} title={t.title} />
          </div>
          <div data-reveal className="space-y-4 leading-relaxed lg:col-span-6 lg:pt-11">
            {t.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <div data-reveal className="lg:col-span-5 lg:py-8">
            <h3 className="text-lg leading-tight font-semibold">{t.stepsTitle}</h3>
            <ol className="mt-5 flex flex-wrap gap-2.5">
              {t.steps.map((step, index) => (
                <li key={step} style={{ rotate: `${TILTS[index]}deg` }} className="rounded bg-card-hi px-3.5 py-2 text-base leading-snug text-ink">
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties} className="rounded-[14px] bg-card p-4 md:p-8 lg:col-span-7">
            <h3 className="mb-5 text-lg leading-tight font-semibold">{t.demo.title}</h3>
            {children}
            <p className="mt-3.5 text-sm text-muted">{t.demo.note}</p>
          </div>
        </div>

        <ul className="mt-12 grid gap-x-10 gap-y-7 md:grid-cols-3 lg:mt-14">
          {t.values.map((value, index) => (
            <li key={value.title} data-reveal style={{ "--i": index } as CSSProperties}>
              <p className="flex items-center gap-3 text-lg leading-tight font-semibold text-ink">
                <svg className="h-6 w-6 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[index]}
                </svg>
                {value.title}
              </p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-pretty">{value.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

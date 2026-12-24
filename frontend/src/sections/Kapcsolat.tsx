// Kezdőlap „Kapcsolat” blokkja: elérhetőség és profilok balra (nagy képernyőn megáll görgetés közben), űrlap jobbra;
// mobilon egymás alatt. Az e-mail-cím a Gmail levélíró ablakát nyitja meg, a telefonszám telefonon hív; mellettük Másolás
// gomb (scripts/copy.ts).
// Az űrlapot (ContactForm, React-sziget) az Astro oldal adja be children-ként, mert a
// client:visible csak .astro-ban adható meg.

import type { ReactNode } from "react";

import { messages, type Lang } from "../i18n/index.ts";
import { CONTACT_EMAIL, CONTACT_GMAIL_URL, CONTACT_PHONE, CONTACT_PHONE_URL } from "../utils/contact.ts";
import { SectionHeading } from "../components/ui/SectionHeading.tsx";
import { SocialLinks } from "../components/ui/SocialLinks.tsx";

const copyButton = "rounded-md border border-line px-2.5 py-1 text-xs text-body transition-colors lg:hover:border-accent lg:hover:text-ink";

export function Kapcsolat({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = messages(lang);

  return (
    <section id="kapcsolat">
      <div className="mx-auto grid max-w-280 gap-12 px-5 py-18 md:px-8 md:py-24 lg:grid-cols-12 xl:px-0 xl:py-32">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <SectionHeading title={t.contact.title} lead={t.contact.lead} />
          <dl className="mt-10 space-y-7">
            <div>
              <dt className="text-sm text-muted">{t.contact.emailLabel}</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href={CONTACT_GMAIL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg break-all text-accent underline-offset-4 lg:hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
                {/* JavaScript nélkül rejtve marad, mert akkor nem tudna másolni. */}
                <button type="button" hidden data-copy={CONTACT_EMAIL} data-copied={t.contact.copied} className={copyButton}>
                  {t.contact.copy}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{t.contact.phoneLabel}</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg">
                {/* Telefonon tárcsáz, laptopon sima szöveg másolás gombbal. */}
                <a href={CONTACT_PHONE_URL} className="text-accent lg:hidden">
                  {CONTACT_PHONE}
                </a>
                <span className="hidden text-ink lg:inline">{CONTACT_PHONE}</span>
                {/* JavaScript nélkül rejtve marad, mert akkor nem tudna másolni. */}
                <button type="button" hidden data-copy={CONTACT_PHONE} data-copied={t.contact.copied} className={`${copyButton} max-lg:hidden`}>
                  {t.contact.copy}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{t.contact.profilesLabel}</dt>
              <dd className="mt-3">
                <SocialLinks withLabels />
              </dd>
            </div>
          </dl>
        </div>
        <div data-reveal className="lg:col-span-7">
          {children}
        </div>
      </div>
    </section>
  );
}

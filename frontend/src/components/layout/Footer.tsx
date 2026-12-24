// Lábléc: név, közösségi profilok, telefon (telefonon hív, laptopon kattintásra másol: scripts/copy.ts), e-mail, adatvédelmi
// link, évszám.

import { OWNER } from "../../content/site.ts";
import { messages, paths, type Lang } from "../../i18n/index.ts";
import { CONTACT_EMAIL, CONTACT_GMAIL_URL, CONTACT_PHONE, CONTACT_PHONE_URL } from "../../utils/contact.ts";
import { SocialLinks } from "../ui/SocialLinks.tsx";

export function Footer({ lang }: { lang: Lang }) {
  const t = messages(lang);

  return (
    <footer className="border-t border-line bg-band">
      <div className="mx-auto flex max-w-280 flex-col items-center gap-4 px-5 py-10 text-sm text-muted md:flex-row md:justify-between md:px-8 xl:px-0">
        <p>
          © {new Date().getFullYear()} {OWNER.name[lang]}. {t.footer.rights}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <SocialLinks />
          <a href={CONTACT_PHONE_URL} className="lg:hidden">
            {CONTACT_PHONE}
          </a>
          {/* A legkisebb szélesség miatt a „Másolva” felirat nem mozdítja el a többi linket. */}
          <button
            type="button"
            data-copy={CONTACT_PHONE}
            data-copied={t.contact.copied}
            title={t.contact.copy}
            className="hidden min-w-30 text-center transition-colors hover:text-ink lg:block"
          >
            {CONTACT_PHONE}
          </button>
          <a href={CONTACT_GMAIL_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-ink">
            {CONTACT_EMAIL}
          </a>
          <a href={paths(lang).privacy} className="transition-colors hover:text-ink">
            {t.footer.privacy}
          </a>
        </div>
      </div>
    </footer>
  );
}

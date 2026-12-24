/**
 * A Rólam szekció kipróbálható mini adminja (React-sziget, client:visible): egy mintajelentkezés, amelyet a látogató
 * elfogadhat vagy elutasíthat, és látja, mit intéz el közben a rendszer. Csak a böngészőben él, semmit nem küld el.
 */

import { useRef, useState, type MouseEvent } from "react";

import { messages, type Lang } from "../../i18n/index.ts";
import { buttonPrimary, buttonSecondary } from "./Button.tsx";

type Decision = "waiting" | "accepted" | "rejected";

const CAPACITY = 40;
const FREE_PLACES = 11;

export function ApprovalDemo({ lang }: { lang: Lang }) {
  const t = messages(lang).about.demo;
  const [decision, setDecision] = useState<Decision>("waiting");
  const waiting = decision === "waiting";
  const mainButton = useRef<HTMLButtonElement>(null);

  // A dupla kattintás második fele nem számít, különben rögtön vissza is vonná a döntést.
  function decide(event: MouseEvent, next: Decision) {
    if (event.detail > 1) return;
    setDecision(next);
    mainButton.current?.focus();
  }

  return (
    <div className="rounded-[10px] bg-page p-4 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <p className="text-xl leading-tight font-semibold tracking-[-0.02em] text-ink md:text-[1.375rem]">{t.applicant}</p>
        <p className="text-[0.9375rem] tabular-nums">{t.places(decision === "accepted" ? FREE_PLACES - 1 : FREE_PLACES, CAPACITY)}</p>
      </div>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-pretty">{t.details}</p>

      {/* Döntés után az első gomb marad meg „Újra” felirattal, és az kapja a fókuszt, így billentyűzettel is folytatható. */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex">
        <button ref={mainButton} type="button" onClick={(event) => decide(event, waiting ? "accepted" : "waiting")} className={`${waiting ? buttonPrimary : buttonSecondary} max-sm:px-2`}>
          {waiting ? t.accept : t.again}
        </button>
        {waiting && (
          <button type="button" onClick={(event) => decide(event, "rejected")} className={`${buttonSecondary} max-sm:px-2`}>
            {t.reject}
          </button>
        )}
      </div>

      {/* A láthatatlan szövegek a leghosszabb üzenetnek foglalják a helyet, így a doboz nem ugrik meg. */}
      <div className="mt-4 grid text-base leading-relaxed text-ink">
        {Object.values(t.result).map((text) => (
          <p key={text} aria-hidden="true" className="invisible [grid-area:1/1]">
            {text}
          </p>
        ))}
        <p aria-live="polite" className="[grid-area:1/1]">
          {t.result[decision]}
        </p>
      </div>
    </div>
  );
}

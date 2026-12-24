// Szekciócím: H2 és opcionális bevezető. Minden kezdőlapi szekció ezt használja, így a címek mérete mindenhol egyforma
// (DESIGN.md 3. pont, H2).
// A more egy link a cím mellett jobbra (pl. „Minden munkám (6) →” a Minden projektem oldalra), telefonon alatta.
// Görgetéskor úszik be (data-reveal, scripts/reveal.ts).

interface Props {
  title: string;
  lead?: string;
  more?: { href: string; label: string };
}

export function SectionHeading({ title, lead, more }: Props) {
  return (
    <div data-reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="max-w-2xl">
        <h2 className="text-[clamp(1.75rem,2vw+1rem,2.5rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">{title}</h2>
        {lead && <p className="mt-4 text-body">{lead}</p>}
      </div>
      {more && (
        // Csak a szöveg kap aláhúzást (a nyíl nem), különben a köztük lévő rés aláhúzatlan foltként látszik.
        <a href={more.href} className="group inline-flex items-center gap-2 text-[0.9375rem] font-medium text-accent">
          <span className="underline-offset-4 lg:group-hover:underline">{more.label}</span>
          <span aria-hidden="true" className="transition-transform lg:group-hover:translate-x-0.5">
            →
          </span>
        </a>
      )}
    </div>
  );
}

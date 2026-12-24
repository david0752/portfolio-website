/**
 * A kezdőlap Munkáim és Saját használatra szekciójában külön-külön legfeljebb HOME_LIMIT projekt látszik; a többi a „Minden projektem” oldalon
 * (/munkak/). Ha több projekt van, a fejlesztő a projekt featured jelölésével választja ki, melyik kerüljön a
 * kezdőlapra; ha kevesebbet jelölt meg, a lista sorrendjében töltődik fel. Több jelölés, mint a limit: a build
 * hibával megáll, hogy ne kerülhessen ki téves állapot.
 */

export const HOME_LIMIT = 4;

export function pickForHome<T extends { slug: string; featured?: boolean }>(projects: T[]): T[] {
  const featured = projects.filter((item) => item.featured);
  if (featured.length > HOME_LIMIT) {
    const names = featured.map((item) => item.slug).join(", ");
    throw new Error(`Legfeljebb ${HOME_LIMIT} kiemelt (featured) projekt lehet, most ${featured.length}: ${names}`);
  }
  if (projects.length <= HOME_LIMIT) return projects;
  // A kiemeltek, majd a lista elejéről a többi, amíg a limit be nem telik; a megjelenés a lista sorrendjét tartja.
  const chosen = new Set([...featured, ...projects.filter((item) => !item.featured)].slice(0, HOME_LIMIT));
  return projects.filter((item) => chosen.has(item));
}

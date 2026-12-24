/**
 * Technológia-címke logóval (a Stack blokkban és a projektoldalak stack részén).
 * A márkalogók a simple-icons csomagból jönnek a márka saját színével; ami ott nincs (REST API, ChatGPT), az a
 * Tabler ikoncsomagból (MIT). Mindkettő csak építéskor fut: a böngészőbe kész SVG kerül, JavaScript nem.
 * Minden logónak két színe van, a két témához (index.css .tech-logo): sötét háttéren a nagyon sötét márkaszín (pl. Express)
 * világos lesz, fehér háttéren a nagyon világos (pl. JavaScript, React) sötétebb.
 * Ismeretlen névnél logó nélküli címke.
 */

import type { CSSProperties } from "react";

import { icons as tabler } from "@iconify-json/tabler";
import {
  siAstro,
  siClaude,
  siCloudflare,
  siCss,
  siDocker,
  siExpress,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siLinux,
  siMysql,
  siNginx,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siRust,
  siSqlite,
  siTailwindcss,
  siTypescript,
  siVite,
  siVitest,
  type SimpleIcon,
} from "simple-icons";

// Kitöltött márkalogók (simple-icons, 24x24, egy path + márkaszín).
const BRAND: Record<string, SimpleIcon> = {
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Python: siPython,
  Rust: siRust,
  HTML: siHtml5,
  CSS: siCss,
  React: siReact,
  Astro: siAstro,
  "Tailwind CSS": siTailwindcss,
  Vite: siVite,
  "Node.js": siNodedotjs,
  Express: siExpress,
  PostgreSQL: siPostgresql,
  Docker: siDocker,
  MySQL: siMysql,
  SQLite: siSqlite,
  "Linux VPS": siLinux,
  nginx: siNginx,
  Cloudflare: siCloudflare,
  Git: siGit,
  GitHub: siGithub,
  Vitest: siVitest,
  Claude: siClaude,
};

// Vonalas ikonok a Tablerből (24x24, a body kész SVG-tartalom, currentColor színnel).
const LINE: Record<string, { body: string; color: string }> = {
  "REST API": { body: tabler.icons.api.body, color: "var(--accent)" },
  ChatGPT: { body: tabler.icons["brand-openai"].body, color: "var(--ink)" },
};

// A márkaszín a két témához; ami az adott háttéren alig látszana, azt a szövegszín váltja, illetve sötétedik.
function logoColors(hex: string): CSSProperties {
  const [r, g, b] = [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16));
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return {
    "--on-dark": brightness < 70 ? "var(--ink)" : `#${hex}`,
    "--on-light": brightness > 140 ? `color-mix(in srgb, #${hex} 62%, black)` : `#${hex}`,
  } as CSSProperties;
}

const iconClass = "h-4.5 w-4.5 shrink-0";

export function TechChip({ name }: { name: string }) {
  const brand = BRAND[name];
  const line = LINE[name];

  return (
    <li className="inline-flex items-center gap-2.5 rounded-lg border border-line bg-card px-3 py-2 text-[0.9375rem] text-ink transition-colors duration-200 lg:hover:border-accent/60">
      {brand && (
        <svg className={`tech-logo ${iconClass}`} viewBox="0 0 24 24" style={logoColors(brand.hex)} aria-hidden="true">
          <path d={brand.path} />
        </svg>
      )}
      {/* A Tabler-ikon tartalma a csomagból jön (statikus, megbízható adat), ezért beilleszthető HTML-ként. */}
      {line && <svg className={iconClass} viewBox="0 0 24 24" style={{ color: line.color }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: line.body }} />}
      {name}
    </li>
  );
}

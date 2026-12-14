// A nyers mentés szerkezete (old-sites/<slug>/raw): a lerenderelt oldalak HTML-je, a letöltött fájlok az eredeti
// útvonalukon (files/<host>/<útvonal>), és a manifest.json, amely a címekhez a fájlt rendeli.
import { createHash } from "node:crypto";
import { join } from "node:path";

export interface CapturedPage {
  name: string;
  path: string;
  url: string;
  title: string;
  // A lerenderelt HTML a raw mappán belül.
  file: string;
}

export interface Manifest {
  site: string;
  origin: string;
  capturedAt: string;
  pages: CapturedPage[];
  // Cím (fileKey) → a fájl a raw mappán belül, és a tartalom típusa.
  files: Record<string, { file: string; type: string }>;
  // YouTube-videó azonosítója → a borítókép címe (a files között).
  youtube: Record<string, string>;
}

// A fájl kulcsa: a cím a lekérdezés nélkül (a ?ver=… csak gyorsítótár-törő), kivéve a Google Fonts CSS-t, ahol a
// lekérdezés mondja meg, melyik betűtípus kell.
export function fileKey(url: string): string {
  const parsed = new URL(url);
  return parsed.host === "fonts.googleapis.com" ? parsed.href : `${parsed.origin}${parsed.pathname}`;
}

// A fájl helye a raw mappán belül: files/<host>/<útvonal>; a Google Fonts CSS a lekérdezés hash-ével.
export function fileLocation(url: string): string {
  const parsed = new URL(url);
  if (parsed.host === "fonts.googleapis.com") {
    return join("files", parsed.host, `css-${createHash("sha1").update(parsed.search).digest("hex").slice(0, 10)}.css`);
  }
  const path = decodeURIComponent(parsed.pathname).replace(/[<>:"|?*]/g, "_");
  return join("files", parsed.host, path.endsWith("/") ? `${path}index` : path);
}

// A CSS url(...) hivatkozásai (idézőjellel vagy anélkül).
export const CSS_URL = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;

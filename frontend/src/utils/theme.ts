/**
 * Világos / sötét téma. Alapból az eszköz beállítását követi (Layout.astro head-je állítja be az első képkocka előtt);
 * a menü témagombja után a választás a böngésző helyi tárhelyén marad („theme”), máshová nem kerül.
 */

export type Theme = "dark" | "light";

// A mobilböngésző sávjának színe témánként; az index.css --page értékeivel egyezik (tests/theme.test.ts őrzi).
export const THEME_COLORS: Record<Theme, string> = { dark: "#070b14", light: "#f8f9fc" };

export function toggleTheme(): void {
  const root = document.documentElement;
  const theme: Theme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = THEME_COLORS[theme];
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Letiltott tárhelynél a választás csak erre az oldalra érvényes.
  }
}

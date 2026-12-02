import type { ActiveThemes } from "../lib/schema";

/** Paper texture behind guest pages. Plain themes reset `--t-pattern-*`, hiding the layer. Decorative. */
export function ThemePattern({ themes }: { themes: ActiveThemes }) {
  if (!themes.light.pattern && !themes.dark.pattern) return null;
  return <div aria-hidden="true" data-theme-pattern="" className="theme-pattern" />;
}

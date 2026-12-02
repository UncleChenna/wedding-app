import type { CSSProperties } from "react";

import type { ActiveThemes, Theme } from "./schema";
import { COLOR_TOKENS, RADIUS_TOKENS, SHADOW_TOKENS } from "./tokens";

export type CssVars = Record<`--${string}`, string>;

/** Theme as CSS custom properties; applying them to an element restyles everything inside. */
export function themeToCssVars(theme: Theme): CssVars {
  const vars: CssVars = {};
  for (const token of COLOR_TOKENS) vars[`--t-color-${token}`] = theme.colors[token];
  for (const token of RADIUS_TOKENS) vars[`--t-radius-${token}`] = theme.radii[token];
  for (const token of SHADOW_TOKENS) vars[`--t-shadow-${token}`] = theme.shadows[token];
  vars["--t-font-display"] = `var(--font-${theme.fonts.display})`;
  vars["--t-font-body"] = `var(--font-${theme.fonts.body})`;
  // Reset the optional script font so nested themes don't inherit it.
  vars["--t-font-script"] = `var(--font-${theme.fonts.script ?? theme.fonts.display})`;
  if (theme.pattern) {
    vars["--t-pattern-image"] = `url(${JSON.stringify(theme.pattern.src)})`;
    vars["--t-pattern-opacity"] = String(theme.pattern.strength);
    vars["--t-pattern-size"] = theme.pattern.size;
  } else {
    // Reset rather than omit, so nested plain themes don't inherit a pattern.
    vars["--t-pattern-image"] = "none";
    vars["--t-pattern-opacity"] = "0";
  }
  return vars;
}

/** Inline style for rendering an element in `theme`. */
export function themeStyle(theme: Theme): CSSProperties {
  return {
    ...themeToCssVars(theme),
    colorScheme: theme.colorScheme,
  } as CSSProperties;
}

/** Variables as a rule body, e.g. for test pages. */
export function themeToCssText(theme: Theme, selector = ":root"): string {
  const body = Object.entries(themeToCssVars(theme))
    .map(([key, value]) => `${key}: ${value};`)
    .join(" ");
  return `${selector} { ${body} color-scheme: ${theme.colorScheme}; }`;
}

/** Root stylesheet: light by default, dark when preferred. Server-rendered, so no flash. */
export function activeThemesToCssText(themes: ActiveThemes): string {
  const css = [
    themeToCssText(themes.light, ":root"),
    `@media (prefers-color-scheme: dark) { ${themeToCssText(themes.dark, ":root")} }`,
  ].join("\n");
  // No theme value may close the <style> element.
  if (css.includes("<")) throw new Error('Theme values must not contain "<".');
  return css;
}

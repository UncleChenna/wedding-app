import { selectDropdown } from "./select-dropdown";
import type { Page } from "@playwright/test";

import { themeToCssVars, type Theme } from "../../src/modules/theming";

import { settleAnimations } from "./axe";

/** Render the page in `theme` by overriding variables on <html>, clearing existing inline ones first. */
export async function applyTheme(
  page: Page,
  theme: Theme,
  settle: (page: Page) => Promise<void> = settleAnimations,
): Promise<void> {
  // Interactive previews scope variables below <html>; switch their real control too.
  const previewTheme = page.getByRole("combobox", { name: "Preview theme", exact: true });
  if (await previewTheme.count()) await selectDropdown(previewTheme, theme.id);
  // Match the device setting too, so scheme-dependent CSS (theme-color, pattern) agrees.
  await page.emulateMedia({ colorScheme: theme.colorScheme });
  await page.evaluate(
    ({ vars, scheme, id }) => {
      const root = document.documentElement;
      for (const key of [...root.style]) if (key.startsWith("--t-")) root.style.removeProperty(key);
      for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value);
      root.style.colorScheme = scheme;
      root.dataset.theme = id;
    },
    { vars: themeToCssVars(theme), scheme: theme.colorScheme, id: theme.id },
  );
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
}

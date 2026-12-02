/** Fallback light/dark pair for static previews and database outages. Live pages use server/active-themes.ts. */
export const ACTIVE_THEME_IDS = {
  light: "ivory-gold",
  dark: "midnight-champagne",
} as const;

/** Where there's no viewer: link previews, seed data, preview defaults. */
export const DEFAULT_COLOR_SCHEME = "light";

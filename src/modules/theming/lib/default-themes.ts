import type { ActiveThemes, Theme } from "./schema";
import ivoryGold from "../themes/ivory-gold.json" with { type: "json" };
import midnightChampagne from "../themes/midnight-champagne.json" with { type: "json" };

/** Default pair for the crash page, read from JSON so browser code doesn't ship Zod. A test keeps it in sync. */
export const defaultActiveThemes: ActiveThemes = {
  light: ivoryGold as Theme,
  dark: midnightChampagne as Theme,
};

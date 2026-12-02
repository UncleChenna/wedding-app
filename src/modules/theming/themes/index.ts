import { loadTheme } from "../lib/load-theme";
import type { Theme } from "../lib/schema";
import blushSage from "./blush-sage.json" with { type: "json" };
import emeraldNight from "./emerald-night.json" with { type: "json" };
import ivoryGold from "./ivory-gold.json" with { type: "json" };
import midnightChampagne from "./midnight-champagne.json" with { type: "json" };

/** Every theme (see docs/theming.md). Validated on load, so an inaccessible theme fails tests and the build. */
export const themes: readonly Theme[] = [ivoryGold, midnightChampagne, emeraldNight, blushSage].map(
  loadTheme,
);

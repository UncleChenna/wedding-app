import localFont from "next/font/local";

import type { FontKey } from "../lib/schema";

import "../font-fallbacks.css";

/**
 * Font registry. Each font exposes `--font-<key>`; to add one, load it here and add its key to
 * FONT_KEYS in lib/schema.ts. Primary subsets keep first paint small; unicode ranges avoid full downloads.
 */
const cormorantComplete = localFont({
  preload: false,
  src: [
    { path: "../fonts/cormorant.woff2", weight: "400 600", style: "normal" },
    { path: "../fonts/cormorant-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-cormorant-complete",
  display: "swap",
  // Times New Roman may be absent on Linux; our local face also covers Liberation Serif.
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0142, U+0145-1E43, U+1E46-1EC9, U+1ECE-1EE3, U+1EE6-1FFF, U+2070-209F, U+20D0-10FFFF",
    },
  ],
  fallback: ["Cormorant Metric Fallback"],
});

const cormorant = localFont({
  // No preload: it would download italic even on plain ordering pages.
  preload: false,
  src: [
    { path: "../fonts/cormorant-common.woff2", weight: "400 600", style: "normal" },
    { path: "../fonts/cormorant-italic-common.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  // Times New Roman may be absent on Linux; our local face also covers Liberation Serif.
  adjustFontFallback: false,
  fallback: ["var(--font-cormorant-complete)"],
});
// Alternate-theme fonts load on demand, not during first paint.
const playfairComplete = localFont({
  src: [{ path: "../fonts/playfair.woff2", weight: "400 900", style: "normal" }],
  preload: false,
  variable: "--font-playfair-complete",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0142, U+0145-1E43, U+1E46-1EC9, U+1ECE-1EE3, U+1EE6-1FFF, U+2070-209F, U+20D0-10FFFF",
    },
  ],
  fallback: ["Playfair Metric Fallback"],
});

const playfair = localFont({
  src: [{ path: "../fonts/playfair-common.woff2", weight: "400 900", style: "normal" }],
  preload: false,
  variable: "--font-playfair",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["var(--font-playfair-complete)"],
});
const interComplete = localFont({
  preload: false,
  src: [{ path: "../fonts/inter.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter-complete",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0142, U+0145-1E43, U+1E46-1EC9, U+1ECE-1EE3, U+1EE6-1FFF, U+2070-209F, U+20D0-10FFFF",
    },
  ],
  fallback: ["Inter Metric Fallback"],
});

const inter = localFont({
  // Jost themes don't need Inter.
  preload: false,
  src: [{ path: "../fonts/inter-common.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["var(--font-inter-complete)"],
});
const jostComplete = localFont({
  src: [{ path: "../fonts/jost.woff2", weight: "100 900", style: "normal" }],
  preload: false,
  variable: "--font-jost-complete",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0142, U+0145-1E43, U+1E46-1EC9, U+1ECE-1EE3, U+1EE6-1FFF, U+2070-209F, U+20D0-10FFFF",
    },
  ],
  fallback: ["Jost Metric Fallback"],
});

const jost = localFont({
  src: [{ path: "../fonts/jost-common.woff2", weight: "100 900", style: "normal" }],
  preload: false,
  variable: "--font-jost",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["var(--font-jost-complete)"],
});

const fonts: Record<FontKey, { variable: string }> = {
  cormorant,
  playfair,
  inter,
  jost,
};

/** Defines every `--font-<key>` variable. Apply to <html>. */
export const fontVariables = Object.values(fonts)
  .concat([cormorantComplete, playfairComplete, interComplete, jostComplete])
  .map((font) => font.variable)
  .join(" ");

// Plain lists without Zod, for browser code.

/** Each becomes `--t-color-<token>` and a Tailwind colour. */
export const COLOR_TOKENS = [
  "background",
  "foreground",
  "surface",
  "surface-muted",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "accent",
  "accent-foreground",
  "border",
  "input",
  "ring",
  // Fixed-meaning statuses (see lib/status.ts), each with a fill, text on fill, tinted panel and panel text.
  "danger",
  "danger-foreground",
  "danger-subtle",
  "danger-subtle-foreground",
  "success",
  "success-foreground",
  "success-subtle",
  "success-subtle-foreground",
  "warning",
  "warning-foreground",
  "warning-subtle",
  "warning-subtle-foreground",
  // Decorative fill for ornaments and panels, never body text.
  "decorative",
  "decorative-foreground",
  // QR codes are always dark on light, even in dark themes.
  "qr-ink",
  "qr-paper",
] as const;

/** Each key must be loaded in components/fonts.ts. */
export const FONT_KEYS = ["cormorant", "playfair", "inter", "jost"] as const;

export const RADIUS_TOKENS = ["sm", "md", "lg"] as const;
export const SHADOW_TOKENS = ["sm", "md", "lg"] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];
export type FontKey = (typeof FONT_KEYS)[number];

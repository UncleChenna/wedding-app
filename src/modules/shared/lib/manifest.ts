import type { MetadataRoute } from "next";
import { installationIcons } from "./pwa-assets";
import type { Theme } from "@/modules/theming";

/** Public event identity only. */
export function buildWeddingManifest(
  coupleNames: readonly [string, string],
  theme: Theme,
): MetadataRoute.Manifest {
  return {
    id: "/",
    name: coupleNames.join(" & ") + " — Our wedding",
    short_name: coupleNames.map((name) => Array.from(name)[0]).join(" & "),
    description: "Our wedding celebration.",
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    icons: installationIcons(theme.id),
    theme_color: theme.colors.primary,
    background_color: theme.colors.background,
  };
}

import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { buildWeddingManifest } from "@/modules/shared/lib/manifest";
import { getManifestCoupleNames } from "@/modules/shared/server/manifest-names";
import { getStoredActiveThemes } from "@/modules/theming/server/active-themes";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  // Render per request so the build doesn't pin branding.
  await connection();
  const [names, themes] = await Promise.all([getManifestCoupleNames(), getStoredActiveThemes()]);
  return buildWeddingManifest(names, themes.light);
}

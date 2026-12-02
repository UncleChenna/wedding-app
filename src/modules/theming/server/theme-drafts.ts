import "server-only";
import { loadTheme, ThemeValidationError } from "../lib/load-theme";
import type { Theme } from "../lib/schema";

export type ThemeDraftResult =
  | { status: "saved"; id: string }
  | { status: "denied" | "invalid" | "unavailable"; message: string };

type DraftDependencies = {
  /** Supplied by admin actions: the AAL2 check. */
  authorize: () => Promise<boolean>;
  /** Draft-only: never touches published tokens or caches. */
  save: (theme: Theme) => Promise<void>;
};

/** Caller owns authentication. */
export async function saveValidatedThemeDraft(
  input: unknown,
  dependencies: DraftDependencies,
): Promise<ThemeDraftResult> {
  const unavailable: ThemeDraftResult = {
    status: "unavailable",
    message: "We couldn’t save the theme just now. Please try again.",
  };
  try {
    if (!(await dependencies.authorize())) {
      return { status: "denied", message: "Please sign in with your admin email first." };
    }
  } catch {
    return unavailable;
  }
  let theme: Theme;
  try {
    theme = loadTheme(input);
  } catch (error) {
    if (error instanceof ThemeValidationError) return { status: "invalid", message: error.message };
    return unavailable;
  }
  try {
    await dependencies.save(theme);
    return { status: "saved", id: theme.id };
  } catch {
    // Never return DB error text or connection details.
    return unavailable;
  }
}

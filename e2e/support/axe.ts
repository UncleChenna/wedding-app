import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** WCAG 2.0–2.2, levels A and AA. */
export const WCAG_AA_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

interface Violation {
  id: string;
  impact?: string | null;
  nodes: { target: unknown }[];
}

/** Every A/AA violation fails, whatever axe's impact rating. */
export function describeViolations(violations: readonly Violation[]): string[] {
  return violations.map(
    (v) =>
      `${v.id} (${v.impact ?? "unknown"}): ${v.nodes.map((n) => JSON.stringify(n.target)).join(", ")}`,
  );
}

/** Wait for finite animations so mid-fade text isn't measured; infinite ones are skipped. */
export async function settleAnimations(page: Page): Promise<void> {
  await page.evaluate(async () => {
    // A cancelled transition is fine, but its replacement must finish before measuring.
    for (;;) {
      const animations = document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getTiming().iterations !== Infinity &&
            animation.playState !== "finished" &&
            animation.playState !== "idle",
        );
      if (!animations.length) return;
      await Promise.all(
        animations.map((animation) =>
          animation.finished.catch((error: unknown) => {
            if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
          }),
        ),
      );
    }
  });
}

export async function scanA11y(page: Page): Promise<string[]> {
  await settleAnimations(page);
  const results = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze();
  return describeViolations(results.violations);
}

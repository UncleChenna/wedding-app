import type { ReactNode } from "react";

import { cn } from "../../lib/cn";
import { Divider } from "./decorations";

export interface CenteredPanelProps {
  /** Optional mark above the eyebrow, such as a small Monogram. */
  mark?: ReactNode;
  /** Small uppercase label above the title. */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Quiet links under the content. */
  footer?: ReactNode;
  /** `guest`: ornamented divider; `staff`: plain hairline. */
  variant?: "guest" | "staff";
  /** Compact authentication panel; scrolls when the keyboard reduces available height. */
  compact?: boolean;
  className?: string;
}

/** One focused task, centred. Bordered surface on wide screens, edge to edge on phones. */
export function CenteredPanel({
  mark,
  eyebrow,
  title,
  description,
  children,
  footer,
  variant = "guest",
  compact = false,
  className,
}: CenteredPanelProps) {
  return (
    <main
      className={cn(
        "flex w-full flex-1 flex-col items-center justify-center px-6 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:py-10",
        className,
      )}
    >
      <div
        data-centered-panel
        className={cn(
          "w-full max-w-md sm:rounded-lg sm:border sm:border-border sm:bg-surface",
          compact
            ? "max-h-[85dvh] overflow-y-auto px-1 py-1 sm:max-h-none sm:overflow-visible sm:px-10 sm:py-10"
            : "sm:px-10 sm:py-10",
        )}
      >
        <header className="flex flex-col items-center text-center">
          {mark ? <div className="mb-5">{mark}</div> : null}
          {eyebrow ? (
            <p
              className={cn(
                "font-medium tracking-[0.12em] text-primary uppercase",
                // Staff screens keep text at 18px or more.
                variant === "staff" ? "text-lg" : "text-sm",
              )}
            >
              {eyebrow}
            </p>
          ) : null}
          <h1
            className={cn(
              "font-display leading-tight text-balance",
              "text-4xl sm:text-5xl",
              eyebrow ? (compact ? "mt-2" : "mt-4") : "",
            )}
          >
            {title}
          </h1>
          <Divider variant={variant} className={cn("max-w-40", compact ? "mt-4" : "mt-6")} />
          {description ? (
            <div
              className={cn(
                "text-lg leading-relaxed text-pretty text-muted-foreground",
                compact ? "mt-4" : "mt-6",
              )}
            >
              {description}
            </div>
          ) : null}
        </header>
        {children ? <div className={compact ? "mt-6" : "mt-8"}>{children}</div> : null}
        {footer ? (
          <div
            className={cn(
              "flex flex-col items-center gap-1 text-center",
              compact ? "mt-4" : "mt-8",
            )}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </main>
  );
}

/** Touch-sized text link for a CenteredPanel footer. */
export const panelLinkClassName =
  "inline-flex min-h-11 items-center text-lg text-primary underline underline-offset-4";

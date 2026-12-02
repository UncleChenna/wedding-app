import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface ActionBarProps extends HTMLAttributes<HTMLDivElement> {
  /** One short status sentence, announced politely. */
  status?: ReactNode;
  /** Sticky at the bottom on phones, a plain row from `md`. Bleeds into a `px-6` gutter. */
  sticky?: boolean;
}

export function ActionBar({
  status,
  sticky = true,
  className,
  children,
  ...props
}: ActionBarProps) {
  return (
    <div
      data-action-bar={sticky ? "sticky" : ""}
      className={cn(
        "flex flex-col gap-3",
        sticky &&
          "sticky bottom-0 z-10 -mx-6 border-t border-border bg-background px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:static md:mx-0 md:border-0 md:bg-transparent md:p-0",
        className,
      )}
      {...props}
    >
      {status && (
        <p aria-live="polite" className="leading-relaxed">
          {status}
        </p>
      )}
      <div className="flex flex-wrap gap-4">{children}</div>
    </div>
  );
}

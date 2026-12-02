import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../lib/cn";

/** Theme decorations. Use sparingly: one divider between major sections, one monogram per page. */

export interface DividerProps {
  /** `guest` adds an ornament; `staff` is a plain hairline. */
  variant?: "guest" | "staff";
  className?: string;
}

export function Divider({ variant = "guest", className }: DividerProps) {
  if (variant === "staff") {
    return (
      <hr
        data-variant="staff"
        className={cn("w-full border-0 border-t border-border opacity-70", className)}
      />
    );
  }
  return (
    <div
      role="separator"
      data-variant="guest"
      className={cn("flex w-full items-center gap-4 text-border", className)}
    >
      <span className="h-px flex-1 bg-current" />
      <svg data-ornament aria-hidden="true" viewBox="0 0 12 12" className="size-2.5 text-primary">
        <path
          d="M6 0.8 L11.2 6 L6 11.2 L0.8 6 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <span className="h-px flex-1 bg-current" />
    </div>
  );
}

export interface MonogramProps {
  /** The couple's initials, e.g. ["A", "G"]. */
  initials: readonly [string, string];
  /** Hide when the names are already on the page. */
  decorative?: boolean;
  /** `sm` for a brand mark above a heading. */
  size?: "md" | "sm";
  className?: string;
}

export function Monogram({ initials, decorative = false, size = "md", className }: MonogramProps) {
  const [a, b] = initials;
  return (
    <div
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `${a} & ${b} monogram` })}
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-primary text-primary",
        size === "sm" ? "size-16" : "size-24",
        className,
      )}
    >
      <span
        data-initials
        className={cn("font-display leading-none", size === "sm" ? "text-2xl" : "text-4xl")}
      >
        <span>{a}</span>
        <span className={cn("mx-0.5 align-middle", size === "sm" ? "text-base" : "text-2xl")}>
          &amp;
        </span>
        <span>{b}</span>
      </span>
    </div>
  );
}

export interface PaperProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** A panel with the theme's paper texture; plain when the theme has none. */
export function Paper({ children, className, ...props }: PaperProps) {
  return (
    <div className={cn("relative isolate overflow-hidden", className)} {...props}>
      <div aria-hidden="true" data-paper-texture className="paper-texture" />
      {children}
    </div>
  );
}

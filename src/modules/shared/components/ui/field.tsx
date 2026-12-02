import { useId, type ReactNode } from "react";

import { cn } from "../../lib/cn";

export interface FieldMessageProps {
  hint?: string;
  /** Sets aria-invalid and is announced politely. */
  error?: string;
}

export interface FieldIds {
  controlId: string;
  hintId?: string;
  errorId: string;
  /** aria-describedby ids, or undefined. */
  describedBy?: string;
  invalid: boolean;
}

export function useFieldIds({ id, hint, error }: FieldMessageProps & { id?: string }): FieldIds {
  const generated = useId();
  const controlId = id ?? generated;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = `${controlId}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  return { controlId, hintId, errorId, describedBy, invalid: Boolean(error) };
}

/** The error lives in an always-present live region so it's announced when it appears. */
export function FieldMessages({
  hint,
  error,
  ids,
  className,
}: FieldMessageProps & { ids: FieldIds; className?: string }) {
  return (
    <>
      {hint && (
        <p id={ids.hintId} className={cn("text-sm text-muted-foreground", className)}>
          {hint}
        </p>
      )}
      <div aria-live="polite" className={cn("empty:hidden", className)}>
        {error && (
          <p id={ids.errorId} className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    </>
  );
}

export interface FieldProps extends FieldMessageProps {
  label: string;
  id?: string;
  children: (control: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
  }) => ReactNode;
}

/** Label + control + hint + error for custom controls. */
export function Field({ label, hint, error, id, children }: FieldProps) {
  const ids = useFieldIds({ id, hint, error });
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={ids.controlId} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children({
        id: ids.controlId,
        "aria-describedby": ids.describedBy,
        "aria-invalid": ids.invalid ? true : undefined,
      })}
      <FieldMessages hint={hint} error={error} ids={ids} />
    </div>
  );
}

/** Shared look for text-like controls. No width: `cn` doesn't resolve conflicts, so each control sets its own. */
export const controlClasses = cn(
  "rounded-md border border-input bg-surface px-3.5 text-base text-foreground",
  "placeholder:text-muted-foreground",
  "transition-shadow focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60",
);

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "../../lib/cn";

export type ToastTone = "default" | "success" | "danger";

/** Timed notifications close within a minute; failures remain until dismissed. */
export const TOAST_MAX_DURATION = 60_000;

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Ms before auto-dismiss, capped at a minute. Errors persist when omitted. */
  duration?: number;
}

interface ToastItem extends Required<Omit<ToastOptions, "description">> {
  id: number;
  description?: string;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const tones: Record<ToastTone, string> = {
  default: "border-border bg-surface text-foreground",
  success: "border-transparent bg-success text-success-foreground",
  danger: "border-transparent bg-danger text-danger-foreground",
};

// Icon plus screen-reader label, never colour alone.
const toneLabels: Partial<Record<ToastTone, string>> = { success: "Success:", danger: "Error:" };

function ToneIcon({ tone }: { tone: ToastTone }) {
  if (tone === "default") return null;
  return (
    <svg
      aria-hidden="true"
      data-tone-icon={tone}
      viewBox="0 0 24 24"
      className="mt-0.5 size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tone === "success" ? (
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5h.01" />
        </>
      )}
    </svg>
  );
}

export function ToastView({
  title,
  description,
  tone = "default",
  onDismiss,
}: Omit<ToastOptions, "duration"> & { onDismiss?: () => void }) {
  return (
    <div
      className={cn(
        "pointer-events-auto flex w-full items-start gap-3 rounded-md border p-4 shadow-lg",
        tones[tone],
      )}
    >
      <ToneIcon tone={tone} />
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-lg font-semibold">
          {toneLabels[tone] && <span className="sr-only">{toneLabels[tone]} </span>}
          {title}
        </p>
        {description && <p className="text-base opacity-90">{description}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="-m-2.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-80 hover:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const visibleIds = useRef<number[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    visibleIds.current = visibleIds.current.filter((item) => item !== id);
    setItems((current) => current.filter((item) => item.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const toast = useCallback(
    ({ title, description, tone = "default", duration: requested }: ToastOptions) => {
      const duration =
        requested === undefined
          ? tone === "danger"
            ? 0
            : 6000
          : requested > 0
            ? Math.min(requested, TOAST_MAX_DURATION)
            : TOAST_MAX_DURATION;
      const id = nextId.current++;
      visibleIds.current.push(id);
      while (visibleIds.current.length > 3) {
        const oldest = visibleIds.current[0];
        if (oldest !== undefined) dismiss(oldest);
      }
      setItems((current) => [...current, { id, title, description, tone, duration }]);
      if (duration > 0)
        timers.current.set(
          id,
          setTimeout(() => dismiss(id), duration),
        );
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex max-h-[50dvh] flex-col items-center gap-2 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end">
        {/* Errors are assertive; everything else polite. */}
        <div role="alert" className="flex w-full flex-col items-center gap-2 sm:items-end">
          {items
            .filter((item) => item.tone === "danger")
            .map((item) => (
              <div key={item.id} className="w-full max-w-sm">
                <ToastView {...item} onDismiss={() => dismiss(item.id)} />
              </div>
            ))}
        </div>
        <div
          role="status"
          aria-live="polite"
          className="flex w-full flex-col items-center gap-2 sm:items-end"
        >
          {items
            .filter((item) => item.tone !== "danger")
            .map((item) => (
              <div key={item.id} className="w-full max-w-sm">
                <ToastView {...item} onDismiss={() => dismiss(item.id)} />
              </div>
            ))}
        </div>
      </div>
    </ToastContext>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}

/** Optional for independently mounted forms: their persistent inline feedback still works. */
export function useOptionalToast() {
  return useContext(ToastContext);
}

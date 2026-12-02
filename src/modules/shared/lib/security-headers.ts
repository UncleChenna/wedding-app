import { z } from "zod";

/**
 * Security headers for every route. The CSP uses 'unsafe-inline' rather than nonces, which would
 * disable static prerendering. See docs/decisions/0006-security-headers.md.
 */

export interface SecurityHeaderOptions {
  isDev: boolean;
  supabaseUrl?: string;
}

const connectionUrl = z
  .url()
  .transform((value) => new URL(value))
  .refine(
    (url) =>
      (url.protocol === "http:" || url.protocol === "https:") &&
      !url.username &&
      !url.password &&
      /^[a-z0-9.:[\]-]+$/i.test(url.hostname),
  );

export function buildContentSecurityPolicy({ isDev, supabaseUrl }: SecurityHeaderOptions): string {
  const connect = ["'self'"];
  if (supabaseUrl) {
    const parsed = connectionUrl.safeParse(supabaseUrl);
    if (!parsed.success) {
      // Fails closed; never echoes the value.
      throw new Error(
        "NEXT_PUBLIC_SUPABASE_URL must be an HTTP(S) URL with an exact hostname and no credentials",
      );
    }
    const url = parsed.data;
    connect.push(url.origin, `${url.protocol === "https:" ? "wss:" : "ws:"}//${url.host}`);
  }
  if (isDev) connect.push("ws:");

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:"],
    "font-src": ["'self'"],
    "connect-src": connect,
    "media-src": ["'self'", "blob:"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
  };

  return Object.entries(directives)
    .map(([key, values]) => [key, ...values].join(" "))
    .join("; ");
}

export function securityHeaders(options: SecurityHeaderOptions): { key: string; value: string }[] {
  return [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(options),
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Camera for gate QR scanning.
    {
      key: "Permissions-Policy",
      value: "camera=(self), microphone=(), geolocation=(), payment=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ...(options.isDev
      ? []
      : [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ]),
  ];
}

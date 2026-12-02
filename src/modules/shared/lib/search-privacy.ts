// Private pages are never indexed. /i and /p use a noindex header, not robots.txt, so link-preview
// crawlers can still read their Open Graph tags.

// Same value src/proxy.ts sets.
export const NOINDEX_VALUE = "noindex, nofollow";

/** Matched as `/<prefix>` and `/<prefix>/...`. */
export const PRIVATE_ROUTE_PREFIXES = [
  "i",
  "p",
  "order",
  "offline",
  "staff",
  "checkin",
  "kitchen",
  "bar",
  "admin",
  "dev",
  "invitation-preview",
  "api",
] as const;

/** Staff, admin and tooling paths. */
export const ROBOTS_DISALLOW = [
  "/staff",
  "/checkin",
  "/kitchen",
  "/bar",
  "/admin",
  "/dev",
  "/api",
] as const;

type HeaderRule = { source: string; headers: { key: string; value: string }[] };

export function noindexHeaderRules(): HeaderRule[] {
  const header = [{ key: "X-Robots-Tag", value: NOINDEX_VALUE }];
  return PRIVATE_ROUTE_PREFIXES.flatMap((prefix) => [
    { source: `/${prefix}`, headers: header },
    { source: `/${prefix}/:path*`, headers: header },
  ]);
}

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_ROUTE_PREFIXES.some(
    (prefix) => pathname === `/${prefix}` || pathname.startsWith(`/${prefix}/`),
  );
}

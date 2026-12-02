/**
 * Default service-worker policy (ADR 0014, docs/pwa.md): an allowlist that caches only immutable
 * Next build assets. Pages, APIs, admin, RSC and mutations always hit the network.
 * `cachePolicy` is embedded in /sw.js via toString, so keep it self-contained.
 */

/** `network-offline-fallback`: navigations go to the network; on failure the generic offline page is shown. */
export type CachePolicy = "cache-first" | "network-only" | "network-offline-fallback";

export interface PolicyRequest {
  method: string;
  url: string;
  origin: string;
  headers: { has(name: string): boolean };
  /** "navigate" for a page load. */
  mode?: string;
}

/** Bump when cached content or layout changes; old caches are deleted on activate. */
export const SW_CACHE_VERSION = 2;
export const SW_CACHE_PREFIX = "wedding-";
export const SW_STATIC_CACHE = `${SW_CACHE_PREFIX}static-v${SW_CACHE_VERSION}`;
/** Only the public offline page. */
export const SW_OFFLINE_CACHE = `${SW_CACHE_PREFIX}offline-v${SW_CACHE_VERSION}`;
export const SW_OFFLINE_URL = "/offline";

export function cachePolicy(request: PolicyRequest): CachePolicy {
  if (request.method !== "GET") return "network-only";
  if (request.headers.has("rsc") || request.headers.has("next-router-prefetch")) {
    return "network-only";
  }
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return "network-only";
  }
  if (url.origin !== request.origin) return "network-only";
  if (request.mode === "navigate") return "network-offline-fallback";
  if (url.search) return "network-only";
  // Fixed-copy offline fonts: public, never guest data.
  if (
    /^\/offline-assets\/(?:cormorant|inter|playfair|jost)-[a-f0-9]{16}\.woff2$/.test(url.pathname)
  )
    return "cache-first";
  // Content-hashed build output: immutable and public.
  if (/^\/_next\/static\/[\w./-]+$/.test(url.pathname) && !url.pathname.includes("..")) {
    return "cache-first";
  }
  return "network-only";
}

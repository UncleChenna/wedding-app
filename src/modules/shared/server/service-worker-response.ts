import "server-only";
import { serviceWorkerSource } from "./service-worker";

/** /sw.js must never be cached itself, so updates are always noticed. */
export function serviceWorkerResponse(
  scanner: { build: string; assets: readonly string[]; verifier?: string } | null = null,
): Response {
  // Next.js strips route-handler Content-Encoding headers. Return source text
  // and let the framework compress it so browsers receive executable JavaScript.
  return new Response(serviceWorkerSource(scanner), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}

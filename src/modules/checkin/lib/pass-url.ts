import { passHref } from "@/modules/shared/lib/routes";

/** The pass QR opens this read-only page (ADR 0020). It never reveals `/i/<token>`, so a forwarded pass can't edit an RSVP. */
export function gatePassPath(token: string): string {
  return passHref(token);
}

export function gatePassUrl(siteUrl: string, token: string): string {
  return new URL(gatePassPath(token), siteUrl).toString();
}

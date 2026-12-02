import { verifyGatePass, type GatePassVerification, type GatePublicKey } from "./gate-token";

export type ScannerTokenVerification =
  GatePassVerification | { ok: false; reason: "session-expired" };

/**
 * Caller supplies the trusted session deadline (ADR 0020). A valid credential doesn't admit:
 * status, token version and allowance are checked next.
 */
export async function verifyScannerToken(
  token: string,
  keys: readonly GatePublicKey[],
  policy: { now: number; sessionExpiresAt: number },
): Promise<ScannerTokenVerification> {
  if (
    !Number.isFinite(policy.now) ||
    !Number.isFinite(policy.sessionExpiresAt) ||
    policy.now >= policy.sessionExpiresAt
  ) {
    return { ok: false, reason: "session-expired" };
  }
  return verifyGatePass(token, keys, { now: policy.now });
}

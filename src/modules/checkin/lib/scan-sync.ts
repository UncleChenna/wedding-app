import { z } from "zod";
import { decideAdmission, type AdmissionInvitation } from "./admission";

/** Batch a gate device uploads on reconnect. `clientEventId` makes retries safe. */
export const SCAN_RESULTS = ["valid", "already_used", "invalid", "revoked", "not_rsvped"] as const;
export const MAX_SYNC_EVENTS = 200;

export const scanEventSchema = z
  .strictObject({
    clientEventId: z.uuid(),
    /** Null when the pass didn't match an invitation. */
    invitationId: z.uuid().nullable(),
    passVersion: z.int().min(1).max(1_000_000),
    reportedAt: z.iso.datetime({ offset: true }),
    reportedResult: z.enum(SCAN_RESULTS),
    /** Only a valid scan admits anyone. */
    reportedPeople: z.int().min(0).max(50),
    kind: z.enum(["admission", "observation"]).optional(),
    inputMethod: z.enum(["qr", "manual"]).optional(),
  })
  .refine(
    (event) =>
      event.kind === "observation"
        ? event.reportedPeople === 0
        : (event.reportedResult === "valid") === event.reportedPeople > 0,
    {
      message: "A valid scan admits at least one person; any other result admits nobody.",
      path: ["reportedPeople"],
    },
  );
export type ScanEventReport = z.infer<typeof scanEventSchema>;

export const scanSyncBatchSchema = z.strictObject({
  events: z.array(scanEventSchema).min(1).max(MAX_SYNC_EVENTS),
});

/** The server checks original identity, not the uploading tab. */
export const scanSyncUploadSchema = scanSyncBatchSchema.extend({
  expectedActor: z.strictObject({
    staffId: z.uuid(),
    deviceId: z
      .string()
      .min(1)
      .max(128)
      .regex(/^[A-Za-z0-9_-]+$/),
  }),
});

export type ScanResult = (typeof SCAN_RESULTS)[number];

/**
 * One acknowledgement per event:
 * - `recorded`: stored now. `duplicate`: already stored.
 * - `rejected`: id reused for a different scan; nothing stored.
 * - `retry`: not stored; the device must resend.
 */
export type ScanEventAck =
  | {
      clientEventId: string;
      status: "recorded" | "duplicate";
      result: ScanResult;
      admitted: number;
      conflict: boolean;
    }
  | { clientEventId: string; status: "rejected" | "retry" };

export type ReconcileState = { invitation: AdmissionInvitation | null; admittedSoFar: number };

export type ReconciledScan = { result: ScanResult; admitted: number; conflict: boolean };

/**
 * What an uploaded scan counts for. Reports are always kept as evidence; only the canonical
 * count is bounded. Valid scans count up to the remaining allowance (excess is a conflict);
 * scans the server would refuse count nobody and are flagged; device refusals need no review.
 */
export function reconcileScan(report: ScanEventReport, state: ReconcileState): ReconciledScan {
  if (report.kind === "observation") {
    return report.reportedPeople === 0
      ? { result: report.reportedResult, admitted: 0, conflict: false }
      : { result: "invalid", admitted: 0, conflict: true };
  }
  if (report.reportedResult !== "valid") {
    return { result: report.reportedResult, admitted: 0, conflict: false };
  }
  const decision = decideAdmission({
    invitation: state.invitation,
    passVersion: report.passVersion,
    admittedSoFar: state.admittedSoFar,
    requested: report.reportedPeople,
  });
  switch (decision.result) {
    case "valid":
      return { result: "valid", admitted: decision.admit, conflict: false };
    case "too_many":
      return { result: "valid", admitted: decision.remaining, conflict: true };
    case "bad_count":
      // Unreachable for a validated report.
      return { result: "invalid", admitted: 0, conflict: true };
    default:
      return { result: decision.result, admitted: 0, conflict: true };
  }
}

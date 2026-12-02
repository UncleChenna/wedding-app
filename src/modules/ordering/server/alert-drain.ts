import "server-only";
import { logger } from "@/modules/shared/lib/logger";
import { ALERT_MAX_ATTEMPTS, dueBatches, type PendingAlert } from "../lib/alerts";
import type { Station } from "../lib/stations";

/** Queued alert storage: a DB outbox written with the order (ADR 0022); tests use `memoryAlertOutbox`. */
export interface AlertOutbox {
  /** Claimed so concurrent drains never double-send. */
  claimPending(now: Date): Promise<PendingAlert[]>;
  markSent(ids: readonly string[], now: Date): Promise<void>;
  /** Back to pending, or give up after `ALERT_MAX_ATTEMPTS`. */
  markFailed(ids: readonly string[], now: Date): Promise<void>;
  release(ids: readonly string[]): Promise<void>;
}

/** Sends one message to a station's opted-in recipients. */
export type AlertSender = (message: { station: Station; text: string }) => Promise<void>;

export type DrainResult = { sent: number; failed: number; waiting: number };

/** One drain tick: send due batches, leave the rest. Failed sends retry later; boards stay the source of truth. */
export async function drainAlerts(
  outbox: AlertOutbox,
  send: AlertSender,
  now: Date,
): Promise<DrainResult> {
  const claimed = await outbox.claimPending(now);
  const batches = dueBatches(claimed, now);
  const due = new Set(batches.flatMap((batch) => batch.ids));
  const waiting = claimed.filter((alert) => !due.has(alert.id)).map((alert) => alert.id);
  if (waiting.length) await outbox.release(waiting);
  const result: DrainResult = { sent: 0, failed: 0, waiting: waiting.length };
  for (const batch of batches) {
    try {
      await send({ station: batch.station, text: batch.text });
      await outbox.markSent(batch.ids, now);
      result.sent += batch.ids.length;
    } catch {
      // Never log the message: it can contain a guest's note.
      logger
        .child({ module: "order-alerts" })
        .warn("Order alert send failed", { station: batch.station, alerts: batch.ids.length });
      await outbox.markFailed(batch.ids, now);
      result.failed += batch.ids.length;
    }
  }
  return result;
}

/** Placeholder sender: logs counts only, contacts no one. */
export const loggingSender: AlertSender = async ({ station, text }) => {
  logger
    .child({ module: "order-alerts" })
    .info("Order alert ready (no provider yet)", { station, lines: text.split("\n").length });
};

/** Records messages instead of sending. */
export function dryRunSender(): AlertSender & { sent: { station: Station; text: string }[] } {
  const sent: { station: Station; text: string }[] = [];
  const send = (async (message: { station: Station; text: string }) => {
    sent.push(message);
  }) as AlertSender & { sent: typeof sent };
  send.sent = sent;
  return send;
}

type MemoryRow = PendingAlert & {
  status: "pending" | "claimed" | "sent" | "failed";
  attempts: number;
};

/** Same claim/retry semantics as the database outbox. */
export function memoryAlertOutbox() {
  const rows: MemoryRow[] = [];
  const find = (ids: readonly string[]) => rows.filter((row) => ids.includes(row.id));
  const outbox: AlertOutbox & { rows: MemoryRow[]; enqueue(alert: PendingAlert): void } = {
    rows,
    enqueue(alert) {
      rows.push({ ...alert, status: "pending", attempts: 0 });
    },
    async claimPending() {
      const pending = rows.filter((row) => row.status === "pending");
      for (const row of pending) row.status = "claimed";
      return pending.map(({ id, station, createdAt, text }) => ({ id, station, createdAt, text }));
    },
    async markSent(ids) {
      for (const row of find(ids)) row.status = "sent";
    },
    async markFailed(ids) {
      for (const row of find(ids)) {
        row.attempts++;
        row.status = row.attempts >= ALERT_MAX_ATTEMPTS ? "failed" : "pending";
      }
    },
    async release(ids) {
      for (const row of find(ids)) row.status = "pending";
    },
  };
  return outbox;
}

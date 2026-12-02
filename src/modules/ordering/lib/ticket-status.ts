import { z } from "zod";

/** received → preparing → served, or cancelled before served. */
import { TICKET_STATUSES, type TicketStatus } from "./ticket-status-values";
export { TICKET_STATUSES, type TicketStatus } from "./ticket-status-values";

const MOVES: Record<TicketStatus, readonly TicketStatus[]> = {
  received: ["preparing", "served", "cancelled"],
  preparing: ["served", "cancelled"],
  served: [],
  cancelled: [],
};

/** Final: a mistake there is a new order, not an undo. */
export function canMove(from: TicketStatus, to: TicketStatus): boolean {
  return MOVES[from].includes(to);
}

export const MAX_CANCEL_REASON = 200;

export const ticketMoveSchema = z
  .strictObject({
    stationOrderId: z.uuid(),
    /** What the board showed; refused if another tablet moved it first. */
    from: z.enum(TICKET_STATUSES),
    to: z.enum(TICKET_STATUSES),
    reason: z.string().trim().max(MAX_CANCEL_REASON).optional(),
  })
  .refine((move) => move.to !== "cancelled" || Boolean(move.reason), {
    message: "Say why the order is cancelled.",
    path: ["reason"],
  });
export type TicketMove = z.infer<typeof ticketMoveSchema>;

export type TicketMoveResult =
  | { status: "moved"; ticketStatus: TicketStatus; movedAt: string }
  | { status: "stale"; current: TicketStatus }
  | { status: "illegal" | "not_found" };

/** Guest-facing status: cancelled if all are, served if all live ones are, preparing once work starts. */
export function orderStatusFrom(tickets: readonly TicketStatus[]): TicketStatus {
  const live = tickets.filter((status) => status !== "cancelled");
  if (live.length === 0) return "cancelled";
  if (live.every((status) => status === "served")) return "served";
  if (live.some((status) => status !== "received")) return "preparing";
  return "received";
}

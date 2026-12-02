import { z } from "zod";
import { OPEN_TICKET_STATUSES } from "./station-board";

/** A host's board: open tickets for their own tables only, never dietary notes. */
const tableSchema = z.strictObject({ number: z.int(), name: z.string().nullable() });

export const hostTicketSchema = z.strictObject({
  id: z.uuid(),
  station: z.enum(["kitchen", "bar"]),
  status: z.enum(OPEN_TICKET_STATUSES),
  createdAt: z.iso.datetime({ offset: true }),
  table: tableSchema,
  items: z.array(z.strictObject({ name: z.string(), quantity: z.int().min(1) })).min(1),
  note: z.string().nullable(),
});
export const hostBoardSchema = z.strictObject({
  generatedAt: z.iso.datetime({ offset: true }),
  tables: z.array(tableSchema),
  tickets: z.array(hostTicketSchema),
});
export type HostTicket = z.infer<typeof hostTicketSchema>;
export type HostBoard = z.infer<typeof hostBoardSchema>;

/** Hosts only serve; preparing and cancelling stay with stations. */
export const hostServeSchema = z.strictObject({
  stationOrderId: z.uuid(),
  /** What the board showed; refused if a station moved it first. */
  from: z.enum(OPEN_TICKET_STATUSES),
});
export type HostServe = z.infer<typeof hostServeSchema>;

/** Hosts poll; only kitchen and bar have live topics. */
export const HOST_POLL_MS = 5_000;

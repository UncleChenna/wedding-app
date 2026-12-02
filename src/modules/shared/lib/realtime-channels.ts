import { z } from "zod";

/**
 * Station live updates (ADR 0024): one private Broadcast topic per station, server-published.
 * Messages carry ids and statuses only; clients refetch details from REST.
 */
export const STATIONS = ["gate", "kitchen", "bar"] as const;
export type Station = (typeof STATIONS)[number];

export function stationTopic(station: Station): `station:${Station}` {
  return `station:${station}`;
}

const orderChanged = z.strictObject({
  stationOrderId: z.uuid(),
  orderId: z.uuid(),
  status: z.enum(["received", "preparing", "ready", "served", "cancelled"]),
});
const checkInRecorded = z.strictObject({
  invitationId: z.uuid().nullable(),
  admitted: z.int().min(0),
  conflict: z.boolean(),
});

/** Every event a station can receive, with its allowed fields. */
export const stationEvents = {
  kitchen: { "order.changed": orderChanged },
  bar: { "order.changed": orderChanged },
  gate: { "checkin.recorded": checkInRecorded },
} as const;

export type StationEvent<S extends Station> = keyof (typeof stationEvents)[S] & string;
export type StationPayload<S extends Station, E extends StationEvent<S>> =
  (typeof stationEvents)[S][E] extends z.ZodType<infer T> ? T : never;

/** From `/api/<station>/realtime-token`. */
export const realtimeTokenSchema = z.strictObject({
  token: z.string().min(1),
  expiresAt: z.iso.datetime(),
});
export type RealtimeToken = z.infer<typeof realtimeTokenSchema>;

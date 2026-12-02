import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "./db/client";
import {
  stationEvents,
  stationTopic,
  type Station,
  type StationEvent,
  type StationPayload,
} from "../lib/realtime-channels";

type Executor = Pick<Db, "execute">;

let available: Promise<boolean> | undefined;

/** No-op on plain Postgres (CI). */
function realtimeAvailable(database: Executor): Promise<boolean> {
  available ??= database
    .execute<{ ok: boolean }>(
      sql`select to_regprocedure('realtime.send(jsonb,text,text,boolean)') is not null as ok`,
    )
    .then((rows) => rows[0]?.ok === true)
    .catch(() => {
      available = undefined;
      return false;
    });
  return available;
}

/**
 * Publishes a notification to a station topic (ADR 0024). Call inside the write's transaction so
 * it's delivered only on commit. The payload is checked against the station contract first.
 */
export async function publishToStation<S extends Station, E extends StationEvent<S>>(
  database: Executor,
  station: S,
  event: E,
  payload: StationPayload<S, E>,
): Promise<void> {
  const events: Record<string, { parse: (value: unknown) => unknown }> = stationEvents[station];
  const schema = events[event];
  if (!schema) throw new Error(`Unknown ${station} event ${event}`);
  const message = schema.parse(payload);
  if (!(await realtimeAvailable(database))) return;
  await database.execute(
    sql`select realtime.send(${JSON.stringify(message)}::jsonb, ${event}, ${stationTopic(station)}, true)`,
  );
}

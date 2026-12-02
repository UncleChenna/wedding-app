import "server-only";
import { and, asc, eq, isNotNull, isNull } from "drizzle-orm";
import type { Db } from "@/modules/shared/server/db/client";
import { staff } from "@/modules/shared/server/db/schema";
import type { Station } from "../lib/stations";

/**
 * Opted-in staff of the station with a WhatsApp number and current access. Queried per batch,
 * so changes apply to the next message.
 */
export function alertRecipients(database: Pick<Db, "select">, station: Station) {
  return database
    .select({ id: staff.id, name: staff.name, number: staff.whatsappNumber })
    .from(staff)
    .where(
      and(
        eq(staff.role, station),
        eq(staff.alertsOptIn, true),
        isNotNull(staff.whatsappNumber),
        isNull(staff.revokedAt),
      ),
    )
    .orderBy(asc(staff.name))
    .then((rows) => rows.flatMap((row) => (row.number ? [{ ...row, number: row.number }] : [])));
}

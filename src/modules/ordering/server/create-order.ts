import "server-only";
import { eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/modules/shared/server/db/client";
import { getEventSettings } from "@/modules/shared/server/settings";
import { publishToStation } from "@/modules/shared/server/realtime-publish";
import { staffEventExpiry } from "@/modules/shared/lib/staff-expiry";
import {
  eventSettings,
  menuItems,
  orderAlerts,
  orderItems,
  orders,
  stationOrders,
  tables,
} from "@/modules/shared/server/db/schema";
import { formatOrderAlert } from "../lib/alerts";
import { orderFingerprint, type OrderResult, type OrderSubmission } from "../lib/order";
import { splitByStation } from "../lib/stations";
import { effectiveItemLimit, overLimitItemIds, rejectTableUsage } from "../lib/order-limits";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Served and cancelled orders free a slot. */
const OPEN_STATUSES = ["received", "preparing", "ready"] as const;

/**
 * Creates one guest submission atomically. The request id makes retries safe: identical replays return
 * the original, a reused id with a different order is refused. Menu rows are locked during checks.
 */
export async function createOrder(
  database: Pick<Db, "transaction">,
  order: OrderSubmission,
  /** Staff may order while guest ordering is closed and skip the cooldown; limits and caps still apply. */
  options: { staffEntered?: boolean; staffId?: string } = {},
): Promise<OrderResult> {
  const fingerprint = orderFingerprint({
    tableNumber: order.table,
    note: order.note,
    items: order.items,
  });
  return database.transaction(async (tx) => {
    const replay = await findReplay(tx, order.clientRequestId, fingerprint);
    if (replay) return replay;

    // Guests can only order while ordering is open (replays were answered above). Event closure takes the
    // same lock, so later submissions see the closed state.
    await tx
      .select({ id: eventSettings.id })
      .from(eventSettings)
      .where(eq(eventSettings.id, 1))
      .for("share");
    const settings = await getEventSettings(tx);
    // Recheck expiry: a staff request may have waited behind closure's lock.
    if (options.staffEntered) {
      const expiresAt = staffEventExpiry(settings.eventDate, settings.timeZone);
      if (!expiresAt || expiresAt <= new Date()) return { status: "rejected", reason: "closed" };
    }
    if (!settings.orderingOpen && !options.staffEntered)
      return { status: "rejected", reason: "closed" };

    // Lock the table row to serialize its submissions across instances.
    const [table] = await tx
      .select({ id: tables.id })
      .from(tables)
      .where(eq(tables.number, order.table))
      .limit(1)
      .for("update");
    if (!table) return { status: "rejected", reason: "table-missing" };
    // A duplicate tap may have committed while we waited: answer it as a replay.
    const raced = await findReplay(tx, order.clientRequestId, fingerprint);
    if (raced) return raced;

    const [usage] = await tx
      .select({
        open: sql<number>`count(*) filter (where ${inArray(orders.status, OPEN_STATUSES)})::int`,
        // Database time, consistent across instances.
        sinceLast: sql<
          number | null
        >`extract(epoch from clock_timestamp() - max(${orders.createdAt}))::float8`,
      })
      .from(orders)
      .where(eq(orders.tableId, table.id));
    const tableRejection = rejectTableUsage(usage, settings, {
      staffEntered: options.staffEntered,
    });
    if (tableRejection) return tableRejection;

    const ids = order.items.map((item) => item.menuItemId);
    const menu = await tx
      .select({
        id: menuItems.id,
        name: menuItems.name,
        station: menuItems.station,
        available: menuItems.isAvailable,
        maxPerOrder: menuItems.maxPerOrder,
      })
      .from(menuItems)
      .where(inArray(menuItems.id, ids))
      .for("share");
    // Item cap, never above the event-wide cap.
    const byId = new Map(
      menu.map((item) => [
        item.id,
        { ...item, maxPerOrder: effectiveItemLimit(item.maxPerOrder, settings.maxItemQuantity) },
      ]),
    );
    if (byId.size !== ids.length) return { status: "rejected", reason: "invalid" };
    const soldOut = ids.filter((id) => !byId.get(id)?.available);
    if (soldOut.length) return { status: "rejected", reason: "sold-out", itemIds: soldOut };
    const overLimit = overLimitItemIds(order.items, byId);
    if (overLimit.length) return { status: "rejected", reason: "over-limit", itemIds: overLimit };

    const [created] = await tx
      .insert(orders)
      .values({
        clientRequestId: order.clientRequestId,
        tableId: table.id,
        notes: order.note || null,
        enteredByStaffId: options.staffEntered ? (options.staffId ?? null) : null,
      })
      .onConflictDoNothing({ target: orders.clientRequestId })
      .returning({ id: orders.id });
    // A concurrent request with the same id won; answer as its replay.
    if (!created)
      return (
        (await findReplay(tx, order.clientRequestId, fingerprint)) ?? { status: "unavailable" }
      );

    // One ticket per station, sharing the submission id.
    const tickets = splitByStation(
      order.items.map((item) => {
        const menuItem = byId.get(item.menuItemId);
        if (!menuItem) throw new Error("Order item lost its menu row");
        return {
          ...item,
          name: menuItem.name,
          station: menuItem.station,
          quantityLimit: menuItem.maxPerOrder,
        };
      }),
    );
    const rows = await tx
      .insert(stationOrders)
      .values(tickets.map(({ station }) => ({ orderId: created.id, station })))
      .returning({ id: stationOrders.id, station: stationOrders.station });
    const stationRow = new Map(rows.map((row) => [row.station, row.id]));
    await tx.insert(orderItems).values(
      tickets.flatMap(({ station, items }) => {
        const stationOrderId = stationRow.get(station);
        if (!stationOrderId) throw new Error("Station ticket was not created");
        return items.map((item) => ({
          orderId: created.id,
          stationOrderId,
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          quantityLimit: item.quantityLimit,
        }));
      }),
    );
    // The alert commits with the order and is sent later by the drain (ADR 0022).
    await tx.insert(orderAlerts).values(
      tickets.map(({ station, items }) => {
        const stationOrderId = stationRow.get(station);
        if (!stationOrderId) throw new Error("Station ticket was not created");
        return {
          stationOrderId,
          station,
          message: formatOrderAlert({ table: order.table, items, note: order.note }, station),
        };
      }),
    );
    // Boards are notified on commit (ADR 0024).
    for (const row of rows) {
      await publishToStation(tx, row.station, "order.changed", {
        stationOrderId: row.id,
        orderId: created.id,
        status: "received",
      });
    }
    return { status: "created", orderId: created.id };
  });
}

async function findReplay(
  tx: Tx,
  clientRequestId: string,
  fingerprint: string,
): Promise<OrderResult | null> {
  const [existing] = await tx
    .select({ id: orders.id, notes: orders.notes, tableNumber: tables.number })
    .from(orders)
    .innerJoin(tables, eq(tables.id, orders.tableId))
    .where(eq(orders.clientRequestId, clientRequestId))
    .limit(1);
  if (!existing) return null;
  const items = await tx
    .select({ menuItemId: orderItems.menuItemId, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, existing.id));
  const stored = orderFingerprint({
    tableNumber: existing.tableNumber,
    note: existing.notes ?? "",
    items,
  });
  return stored === fingerprint
    ? { status: "replayed", orderId: existing.id }
    : { status: "rejected", reason: "mismatch" };
}

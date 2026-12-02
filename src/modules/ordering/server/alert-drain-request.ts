import "server-only";
import { db } from "@/modules/shared/server/db/client";
import { serverEnv } from "@/modules/shared/server/env";
import { logger } from "@/modules/shared/lib/logger";
import { drainAuthorized } from "../lib/drain-auth";
import { staffPushConfig } from "./staff-push-config";
import { drainStaffPush } from "./staff-push-outbox";
import { sendStaffPush } from "./staff-push-send";
import { whatsAppConfig } from "./whatsapp-config";
import { drainWhatsAppAlerts } from "./whatsapp-drain";

const noStore = { "cache-control": "no-store" };

/** POST /api/alerts/drain, called every 10s (ADR 0022). Needs `ALERT_DRAIN_SECRET`; disabled without it. */
export async function alertDrainResponse(request: Request): Promise<Response> {
  const secret = serverEnv.ALERT_DRAIN_SECRET;
  if (!secret) return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  if (!drainAuthorized(request.headers.get("authorization"), secret))
    return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  const whatsApp = whatsAppConfig();
  const pushEnabled = Boolean(staffPushConfig());
  // Channels are independent; an unconfigured one leaves its rows alone.
  if (!whatsApp && !pushEnabled)
    return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  try {
    const [alerts, push] = await Promise.allSettled([
      whatsApp ? drainWhatsAppAlerts(db, whatsApp) : Promise.resolve(null),
      pushEnabled ? drainStaffPush(db, sendStaffPush) : Promise.resolve(null),
    ]);
    if (alerts.status === "rejected" || push.status === "rejected") {
      logger.child({ module: "order-alerts" }).warn("An alert delivery channel could not complete");
      return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
    }
    return Response.json({ ...alerts.value, push: push.value }, { headers: noStore });
  } catch (error) {
    logger.child({ module: "order-alerts" }).error("Order alert drain failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
    return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}

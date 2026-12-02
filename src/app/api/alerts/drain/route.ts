import { connection } from "next/server";

import { alertDrainResponse } from "@/modules/ordering/server/alert-drain-request";

export const maxDuration = 30;

/** Order alert drain (ADR 0022), called by the database every 10s. */
export async function POST(request: Request) {
  await connection();
  return alertDrainResponse(request);
}

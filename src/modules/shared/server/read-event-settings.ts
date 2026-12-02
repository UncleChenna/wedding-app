import "server-only";

import {
  defaultEventSettings,
  eventSettingsSchema,
  type EventSettings,
} from "../lib/event-settings";

/** Only a missing row means defaults; outages and bad data stay errors. */
export async function readEventSettings(
  load: () => Promise<unknown | null>,
): Promise<EventSettings> {
  const row = await load();
  return eventSettingsSchema.parse(row === null ? defaultEventSettings : row);
}

import { createClient } from "@supabase/supabase-js";
import type { RealtimeChannelLike, RealtimeClientLike } from "./station-channel";

export type StationClient = RealtimeClientLike & { disconnect: () => void; connect: () => void };

/**
 * Supabase client for a staff screen's live updates (ADR 0024). Uses `accessToken` so the unused
 * Auth module can't reset the Realtime token. Never reads tables.
 */
export function createStationClient(url: string, publishableKey: string): StationClient {
  let current = publishableKey;
  const client = createClient(url, publishableKey, {
    accessToken: async () => current,
  });
  return {
    realtime: {
      setAuth: async (token: string) => {
        current = token;
        await client.realtime.setAuth(token);
      },
    },
    channel: (topic, options) => client.channel(topic, options) as unknown as RealtimeChannelLike,
    removeChannel: (channel) =>
      client.removeChannel(channel as unknown as Parameters<typeof client.removeChannel>[0]),
    disconnect: () => client.realtime.disconnect(),
    connect: () => client.realtime.connect(),
  };
}

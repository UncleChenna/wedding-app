import { subscribeStation, type RealtimeClientLike } from "@/modules/shared/lib/station-channel";

type Options = {
  client?: RealtimeClientLike;
  refresh: () => Promise<void>;
  /** Reuse the snapshot's change barrier before fetching. */
  invalidate: () => Promise<void>;
  signedOut: () => void;
  subscribe?: typeof subscribeStation;
};

/** Notifications invalidate; their counts are never canonical. */
export function startScannerUpdates({
  client,
  refresh,
  invalidate,
  signedOut,
  subscribe = subscribeStation,
}: Options): () => void {
  let stopped = false;
  const subscription: { stop?: () => void } = {};
  const refetch = async () => {
    if (stopped) return;
    try {
      await refresh();
    } catch {}
  };
  const changed = async () => {
    if (stopped) return;
    try {
      await invalidate();
      await refetch();
    } catch {
      // A failed invalidation must not bypass the snapshot barrier.
    }
  };
  // Independent of WebSocket/token retries, so a stalled token can't disable fallback.
  const poll = setInterval(() => void refetch(), 5_000);
  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(poll);
    subscription.stop?.();
  }
  if (client)
    subscription.stop = subscribe({
      station: "gate",
      client,
      onEvent: (event) => {
        if (event === "checkin.recorded") void changed();
      },
      onResync: () => void refetch(),
      onStatus: (status) => {
        if (!stopped && status === "signed-out") {
          stop();
          signedOut();
        }
      },
    });
  if (stopped) subscription.stop?.();
  return stop;
}

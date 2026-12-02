export const STATIONS = [
  { value: "kitchen", label: "From the kitchen" },
  { value: "bar", label: "From the bar" },
] as const;
export type Station = (typeof STATIONS)[number]["value"];

/** One ticket per station a submission touches, each with only its items, in fixed station order. */
export function splitByStation<T extends { station: Station }>(
  items: readonly T[],
): { station: Station; label: string; items: T[] }[] {
  return STATIONS.map(({ value, label }) => ({
    station: value,
    label,
    items: items.filter((item) => item.station === value),
  })).filter((group) => group.items.length > 0);
}

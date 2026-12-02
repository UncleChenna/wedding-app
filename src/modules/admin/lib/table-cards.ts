import { appRoutes } from "@/modules/shared/lib/routes";

export interface TableCard {
  number: number;
  name: string | null;
}

export interface TableCardWifi {
  name: string;
  password: string | null;
}

/** One card per table, lowest first. */
export function buildTableCards(
  tables: readonly { number: number; name: string | null }[],
): TableCard[] {
  return [...tables]
    .sort((a, b) => a.number - b.number)
    .map(({ number, name }) => ({ number, name: name?.trim() ? name.trim() : null }));
}

/** Every card shares one QR; guests pick their table on the page. */
export function orderUrl(siteUrl: string): string {
  return new URL(appRoutes.order.path, siteUrl).toString();
}

/** Wi-Fi is printed once the network name is set. */
export function wifiDetails(settings: {
  wifiName: string | null;
  wifiPassword: string | null;
}): TableCardWifi | null {
  return settings.wifiName ? { name: settings.wifiName, password: settings.wifiPassword } : null;
}

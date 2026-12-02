import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { AdminAuthForm } from "@/modules/admin/components/admin-auth-form";
import { getPublicEventDetails } from "@/modules/invitations/server/public-event-details";
export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false },
};

async function coupleInitials(): Promise<readonly [string, string]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 30, expire: 300 });
  const [a, b] = (await getPublicEventDetails()).coupleNames;
  return [a.charAt(0).toUpperCase(), b.charAt(0).toUpperCase()];
}

export default async function AdminSignInPage() {
  return <AdminAuthForm initials={await coupleInitials()} />;
}

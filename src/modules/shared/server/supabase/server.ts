import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { clientEnv } from "../../lib/env/client";

/** Supabase client for Server Components and Actions, bound to auth cookies. Auth only; use Drizzle for data. */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(clientEnv.NEXT_PUBLIC_SITE_URL).protocol === "https:",
        path: "/",
      },
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          try {
            for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
          } catch {
            // Cookies are read-only in Server Components; refresh happens in Actions or Route Handlers.
          }
        },
      },
    },
  );
}

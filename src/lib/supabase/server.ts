import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/env";

/**
 * Supabase client bound to the signed-in admin's session cookies.
 * Create a new one per request. Never share between requests.
 */
export async function createSessionClient(): Promise<SupabaseClient | null> {
  // Sessions are per request. This also keeps the auth client, which reads the
  // clock to check token expiry, out of any prerender or prefetch pass.
  await connection();
  const config = getSupabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();

  return createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The proxy refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Server-side gate for every admin page and action. Confirms the session with
 * the auth server (not just the cookie) and checks the admins table.
 * Row level security enforces the same rule in the database.
 */
export async function requireAdmin(): Promise<{ supabase: SupabaseClient; user: User }> {
  const supabase = await createSessionClient();
  if (!supabase) redirect("/admin/login?reason=setup");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin, error } = await supabase.rpc("current_user_is_admin");
  if (error || isAdmin !== true) redirect("/admin/login?reason=forbidden");

  return { supabase, user };
}

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Malta",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Formats a timestamp in Malta time for admin screens. */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}

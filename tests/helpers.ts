import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const CREDENTIALS_FILE = join(__dirname, ".auth", "credentials.json");

export type TestCredentials = {
  admin: { email: string; password: string };
  viewer: { email: string; password: string };
};

/** Reads keys from the running local Supabase stack. Nothing is hard-coded. */
export function localSupabase(): { apiUrl: string; serviceKey: string; publishableKey: string } {
  const raw = execFileSync("npx", ["supabase", "status", "-o", "json"], {
    cwd: join(__dirname, ".."),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const status = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
  return {
    apiUrl: status.API_URL,
    serviceKey: status.SERVICE_ROLE_KEY,
    publishableKey: status.PUBLISHABLE_KEY ?? status.ANON_KEY,
  };
}

let cached: SupabaseClient | null = null;

/** Service-role client for test setup and assertions only. Never used by the app. */
export function serviceClient(): SupabaseClient {
  if (!cached) {
    const { apiUrl, serviceKey } = localSupabase();
    cached = createClient(apiUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return cached;
}

export function credentials(): TestCredentials {
  return JSON.parse(readFileSync(CREDENTIALS_FILE, "utf8"));
}

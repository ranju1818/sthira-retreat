import "server-only";

/**
 * Server-side environment access. Nothing here is ever sent to the browser.
 * See .env.example for what each variable does.
 */

export function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function getEmailConfig(): { apiKey: string; from: string; to: string[] } | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = (process.env.ENQUIRY_NOTIFY_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!apiKey || !from || to.length === 0) return null;
  return { apiKey, from, to };
}

/** Salt for hashing IP addresses before they are stored for rate limiting. */
export function getIpHashSalt(): string {
  return process.env.IP_HASH_SALT || "sthira-preview-salt";
}

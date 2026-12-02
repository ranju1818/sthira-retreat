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

function addressList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Notification settings for one enquiry route. Each route can have its own
 * recipients (ENQUIRY_NOTIFY_TO_YOGA, _SOUND, _SHARED). A route with none set
 * falls back to ENQUIRY_NOTIFY_TO, so nothing changes until routing is agreed.
 */
export function getEmailConfig(
  route?: "yoga" | "sound" | "shared",
): { apiKey: string; from: string; to: string[] } | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const routed =
    route === "yoga"
      ? addressList(process.env.ENQUIRY_NOTIFY_TO_YOGA)
      : route === "sound"
        ? addressList(process.env.ENQUIRY_NOTIFY_TO_SOUND)
        : route === "shared"
          ? addressList(process.env.ENQUIRY_NOTIFY_TO_SHARED)
          : [];
  const to = routed.length > 0 ? routed : addressList(process.env.ENQUIRY_NOTIFY_TO);
  if (!apiKey || !from || to.length === 0) return null;
  return { apiKey, from, to };
}

/** Whether a route has its own recipients, for display in /admin. Never returns the addresses. */
export function isRouteConfigured(route: "yoga" | "sound" | "shared"): boolean {
  const key = { yoga: "ENQUIRY_NOTIFY_TO_YOGA", sound: "ENQUIRY_NOTIFY_TO_SOUND", shared: "ENQUIRY_NOTIFY_TO_SHARED" }[route];
  return addressList(process.env[key]).length > 0;
}

/** Salt for hashing IP addresses before they are stored for rate limiting. */
export function getIpHashSalt(): string {
  return process.env.IP_HASH_SALT || "sthira-preview-salt";
}

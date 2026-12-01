import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import {
  seedExperiences,
  seedPractitioners,
  seedRetreats,
  type Experience,
  type Practitioner,
  type Retreat,
} from "@/content/seed";

/**
 * Public content readers. Each one reads what operators manage in /admin and
 * falls back to the seed copy when Supabase is not configured or unavailable,
 * so a database problem never takes the public site down.
 *
 * Results are cached and tagged. Admin actions call updateTag(CONTENT_TAG).
 */
export const CONTENT_TAG = "managed-content";

/**
 * Admin saves expire this content straight away. The one-minute revalidation
 * is a safety net: if a page happened to be regenerating at the moment of a
 * save, it corrects itself within a minute instead of staying stale.
 */
const CONTENT_LIFE = { stale: 60, revalidate: 60, expire: 3600 };

export async function getPublishedRetreats(): Promise<Retreat[]> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(CONTENT_TAG);

  const supabase = createPublicClient();
  if (!supabase) return seedRetreats.filter((r) => r.status === "published");
  const { data, error } = await supabase
    .from("retreats")
    .select("slug, title, summary, location, duration, group_size, status, confirmation")
    .eq("status", "published")
    .order("sort_order");
  if (error || !data) {
    console.error("[content] retreats read failed:", error?.code ?? "unknown");
    return seedRetreats.filter((r) => r.status === "published");
  }
  return data as Retreat[];
}

export async function getRetreat(slug: string): Promise<Retreat | null> {
  const retreats = await getPublishedRetreats();
  return retreats.find((r) => r.slug === slug) ?? null;
}

export async function getPublishedExperiences(): Promise<Experience[]> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(CONTENT_TAG);

  const supabase = createPublicClient();
  if (!supabase) return seedExperiences.filter((e) => e.status === "published");
  const { data, error } = await supabase
    .from("experiences")
    .select("slug, title, summary, status")
    .eq("status", "published")
    .order("sort_order");
  if (error || !data) {
    console.error("[content] experiences read failed:", error?.code ?? "unknown");
    return seedExperiences.filter((e) => e.status === "published");
  }
  return data as Experience[];
}

export async function getVisiblePractitioners(): Promise<Practitioner[]> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(CONTENT_TAG);

  const supabase = createPublicClient();
  if (!supabase) return seedPractitioners.filter((p) => p.is_visible);
  const { data, error } = await supabase
    .from("practitioners")
    .select("slug, name, role, summary, website_url, approval, is_visible")
    .eq("is_visible", true)
    .order("sort_order");
  if (error || !data) {
    console.error("[content] practitioners read failed:", error?.code ?? "unknown");
    return seedPractitioners.filter((p) => p.is_visible);
  }
  return data as Practitioner[];
}

/**
 * Fallback copies of the admin-managed content. George and Ranjith are the two
 * partners: the public site introduces them from src/content/brand.ts, and
 * these rows are kept so the practitioner slugs stay stable. Anyone else in
 * this list is part of the wider practitioner network.
 *
 * Fallback copies of the admin-managed content. Used when Supabase is not
 * configured or cannot be reached, so public pages still render. Keep in step
 * with the seed rows in supabase/migrations.
 */

export type PublicationStatus = "draft" | "published";
export type ConfirmationState = "proposed" | "confirmed";
export type ApprovalState = "proposed" | "awaiting_approval" | "approved";

export type Retreat = {
  slug: string;
  title: string;
  summary: string;
  location: string;
  duration: string;
  group_size: string;
  status: PublicationStatus;
  confirmation: ConfirmationState;
};

export type Experience = {
  slug: string;
  title: string;
  summary: string;
  status: PublicationStatus;
};

export type Practitioner = {
  slug: string;
  name: string;
  role: string;
  summary: string;
  website_url: string | null;
  approval: ApprovalState;
  is_visible: boolean;
};

export const seedRetreats: Retreat[] = [
  {
    slug: "malta",
    title: "Three days in Malta",
    summary:
      "A proposed three-day retreat of yoga, breath, meditation and sound, held in a small group. Dates, venue and price are not yet confirmed.",
    location: "Malta (venue to be confirmed)",
    duration: "Three days (proposed)",
    group_size: "Small group (number to be confirmed)",
    status: "published",
    confirmation: "proposed",
  },
];

export const seedExperiences: Experience[] = [
  { slug: "yoga", title: "Yoga", summary: "Steady, breath-led practice taught in classes, private sessions and small groups.", status: "published" },
  { slug: "sound", title: "Sound journeys", summary: "Time to lie back and listen while resonant instruments are played live.", status: "published" },
  { slug: "meditation", title: "Meditation", summary: "Simple guided practices for settling attention and resting in stillness.", status: "published" },
  { slug: "breathwork", title: "Breathwork", summary: "Pranayama, the breathing practices of yoga, introduced gradually and gently.", status: "published" },
];

export const seedPractitioners: Practitioner[] = [
  {
    slug: "founder",
    name: "Ranjith",
    role: "Yoga, meditation and pranayama teacher",
    summary:
      "Ranjith is from India and is a certified yoga, meditation and pranayama teacher. Ranjith leads Sthira Yoga.",
    website_url: null,
    approval: "approved",
    is_visible: true,
  },
  {
    slug: "george-attard",
    name: "George Attard",
    role: "Sound practitioner, Anāhata Sound",
    summary:
      "George leads Anāhata Sound and runs Anāhata with George, an independent sound practice in Malta.",
    website_url: "https://anahatawithgeorge.com",
    approval: "proposed",
    is_visible: true,
  },
];

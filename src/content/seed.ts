/**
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
    name: "STHIRA founder",
    role: "Founder and lead yoga teacher",
    summary:
      "Leads the yoga at the centre of every STHIRA class, private session and retreat. A full introduction will be published before launch.",
    website_url: null,
    approval: "approved",
    is_visible: true,
  },
  {
    slug: "george-attard",
    name: "George Attard",
    role: "Sound practitioner, Anāhata with George",
    summary:
      "George runs Anāhata with George, his own independent sound practice. STHIRA hopes to work with him on sound journeys. This collaboration is proposed and subject to his approval.",
    website_url: "https://anahatawithgeorge.com",
    approval: "proposed",
    is_visible: true,
  },
  {
    slug: "olgica",
    name: "Olgica",
    role: "Meditation and pranayama",
    summary:
      "Proposed collaborator for meditation and breathing practices. This involvement has not been confirmed.",
    website_url: null,
    approval: "proposed",
    is_visible: true,
  },
];

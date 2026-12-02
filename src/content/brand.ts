/**
 * Brand architecture for the private preview.
 *
 * The co-branded identity is a PROPOSAL for both partners to review. It is not
 * a confirmed legal or commercial structure. Everything that names the shared
 * venture reads from this file, so the presentation can change in one place.
 *
 * To preview an Anāhata-led retreat identity instead, set
 *   NEXT_PUBLIC_BRAND_IDENTITY=anahata
 * in the environment (or change DEFAULT_IDENTITY below). No page needs editing.
 * The two practices keep their own names in every mode.
 */

export type BrandIdentity = "shared" | "anahata";

const DEFAULT_IDENTITY: BrandIdentity = "shared";

type BrandPreset = {
  /** Plain-text name used in page titles, metadata and emails. */
  name: string;
  /** Wordmark parts. Parts are joined with a multiplication sign when there are two. */
  wordmark: string[];
  /** Spoken name, for accessible labels. */
  spokenName: string;
  tagline: string;
  /** How the shared retreats are named. */
  retreatsName: string;
  /** Line that credits who develops the retreats. */
  retreatsCredit: string;
  /** Two or three letters for the browser tab icon. */
  monogram: string;
};

const presets: Record<BrandIdentity, BrandPreset> = {
  shared: {
    name: "ANĀHATA × STHIRA",
    wordmark: ["Anāhata", "Sthira"],
    spokenName: "Anāhata and Sthira",
    tagline: "Two practices. One shared vision.",
    retreatsName: "Anāhata × Sthira Retreats",
    retreatsCredit: "Developed together by Anāhata Sound and Sthira Yoga",
    monogram: "A×S",
  },
  anahata: {
    name: "ANĀHATA",
    wordmark: ["Anāhata"],
    spokenName: "Anāhata",
    tagline: "Yoga, sound and retreats in Malta.",
    retreatsName: "Anāhata Retreats",
    retreatsCredit: "Anāhata Retreats, with sound by Anāhata Sound and yoga by Sthira Yoga",
    monogram: "A",
  },
};

function resolveIdentity(): BrandIdentity {
  const requested = process.env.NEXT_PUBLIC_BRAND_IDENTITY;
  return requested === "anahata" || requested === "shared" ? requested : DEFAULT_IDENTITY;
}

const identity = resolveIdentity();

export const brand = {
  identity,
  ...presets[identity],
  /** True until both partners have agreed the structure. Shows the proposal notices. */
  isProposal: true,
} as const;

/* ---------------------------------------------------------------- Practices */

export type PracticeKey = "yoga" | "sound";

export type Practice = {
  key: PracticeKey;
  name: string;
  /** Lower-case Sanskrit word the practice is named for. */
  word: string;
  wordMeaning: string;
  lead: string;
  leadLine: string;
  href: string;
  summary: string;
  offerings: string[];
  /** The practitioner's own, independent website, if they have one. */
  externalUrl: string | null;
  externalLabel: string | null;
};

export const practices: Record<PracticeKey, Practice> = {
  yoga: {
    key: "yoga",
    name: "Sthira Yoga",
    word: "sthira",
    wordMeaning: "Steady, stable, grounded.",
    lead: "Ranjith",
    leadLine: "Led by Ranjith",
    href: "/yoga",
    summary: "Steady, breath-led yoga, taught to the person in the room.",
    offerings: ["Yoga classes", "Private yoga", "Group yoga", "Mindful movement", "Yoga programmes"],
    externalUrl: null,
    externalLabel: null,
  },
  sound: {
    key: "sound",
    name: "Anāhata Sound",
    word: "anāhata",
    wordMeaning: "The unstruck sound.",
    lead: "George Attard",
    leadLine: "Led by George Attard",
    href: "/sound",
    summary: "Sound journeys played live, complete in themselves. No yoga required.",
    offerings: [
      "Standalone sound journeys",
      "Private sound sessions",
      "Group sound experiences",
      "Sound baths",
      "Bespoke sound experiences",
    ],
    externalUrl: "https://anahatawithgeorge.com",
    externalLabel: "Anāhata with George",
  },
};

export const practiceList: Practice[] = [practices.sound, practices.yoga];

/* ----------------------------------------------------------------- Partners */

/**
 * The two people developing the proposed venture. Both introductions are
 * deliberately short and limited to facts already public or already approved.
 * Fuller biographies and portraits are added only with each person's approval.
 */
export type Partner = {
  /** Matches the practitioner slug in the database, so partners are not repeated in the network list. */
  slug: string;
  name: string;
  practice: PracticeKey;
  role: string;
  intro: string[];
  /** Shown beside the introduction while it has not been approved by the person it describes. */
  pendingNote: string | null;
};

export const partners: Partner[] = [
  {
    slug: "george-attard",
    name: "George Attard",
    practice: "sound",
    role: "Sound practitioner",
    intro: [
      "George was born in Malta and has shared sound journeys for nine years. George leads Anāhata Sound, and continues to offer private sound journeys through Anāhata with George, the independent practice based in Żejtun.",
    ],
    pendingNote: "Drawn from George’s own website. To be replaced with George’s own words after review.",
  },
  {
    slug: "founder",
    name: "Ranjith",
    practice: "yoga",
    role: "Yoga, meditation and pranayama teacher",
    intro: [
      "Ranjith is from India and is a certified yoga, meditation and pranayama teacher. Ranjith leads Sthira Yoga: classes, private teaching, and the movement, breath and meditation on every shared retreat.",
    ],
    pendingNote: null,
  },
];

export const partnerSlugs: string[] = partners.map((partner) => partner.slug);

/** What the two practices develop together. */
export const sharedOfferings: string[] = [
  "Three-day Malta retreats",
  "Combined yoga and sound experiences",
  "Bespoke wellness retreats",
  "Private group experiences",
  "Future international retreats",
  "Meditation, pranayama and complementary wellness programmes",
];

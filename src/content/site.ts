/**
 * Site-wide configuration. Anything that is a business fact (contact address,
 * social profiles) comes from environment variables so that nothing unconfirmed
 * is hard-coded into the site.
 */

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  name: "STHIRA",
  tagline: "Rooted in stillness. Open to transformation.",
  description:
    "Curated yoga, sound and wellness experiences in Malta. Small retreats, private practice and bespoke programmes, shaped around steadiness and ease.",
  url: resolveSiteUrl(),
  /** Only "true" in a reviewed production launch. Previews are never indexed. */
  indexable: process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || null,
} as const;

export type NavItem = { label: string; href: string };

export const primaryNav: NavItem[] = [
  { label: "Yoga", href: "/yoga" },
  { label: "Retreats", href: "/retreats" },
  { label: "Experiences", href: "/experiences" },
  { label: "Private", href: "/private-experiences" },
  { label: "People", href: "/our-people" },
  { label: "Malta", href: "/malta" },
  { label: "About", href: "/about" },
];

export const footerNav: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Practice",
    items: [
      { label: "STHIRA Yoga", href: "/yoga" },
      { label: "Experiences", href: "/experiences" },
      { label: "Sound", href: "/experiences/sound" },
      { label: "Meditation and breath", href: "/experiences/meditation" },
    ],
  },
  {
    heading: "Retreats",
    items: [
      { label: "All retreats", href: "/retreats" },
      { label: "Three days in Malta", href: "/retreats/malta" },
      { label: "Private experiences", href: "/private-experiences" },
      { label: "Why Malta", href: "/malta" },
    ],
  },
  {
    heading: "STHIRA",
    items: [
      { label: "About", href: "/about" },
      { label: "Our people", href: "/our-people" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

/** Routes whose first section is plain ivory, so the header starts solid. */
export const plainHeaderRoutes = ["/our-people", "/contact", "/privacy", "/terms", "/credits"];

/** Every public route, used by the sitemap and by the end-to-end tests. */
export const publicRoutes = [
  "/",
  "/yoga",
  "/retreats",
  "/retreats/malta",
  "/experiences",
  "/experiences/sound",
  "/experiences/meditation",
  "/our-people",
  "/about",
  "/malta",
  "/private-experiences",
  "/contact",
  "/privacy",
  "/terms",
  "/credits",
] as const;

/**
 * Site-wide configuration. Anything that is a business fact (contact address,
 * social profiles) comes from environment variables so that nothing unconfirmed
 * is hard-coded into the site.
 */

import { brand } from "./brand";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  name: brand.name,
  tagline: brand.tagline,
  description:
    "Anāhata Sound and Sthira Yoga in Malta. Yoga, standalone sound journeys and shared retreats, developed together by two complementary practices.",
  url: resolveSiteUrl(),
  /** Only "true" in a reviewed production launch. Previews are never indexed. */
  indexable: process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || null,
} as const;

export type NavItem = { label: string; href: string };

export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Sound", href: "/sound" },
  { label: "Yoga", href: "/yoga" },
  { label: "Retreats", href: "/retreats" },
  { label: "Private Experiences", href: "/private-experiences" },
  { label: "Our Story", href: "/our-story" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Practices",
    items: [
      { label: "Anāhata Sound", href: "/sound" },
      { label: "Sthira Yoga", href: "/yoga" },
      { label: "Yoga and sound together", href: "/experiences" },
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
    heading: "Together",
    items: [
      { label: "Our story", href: "/our-story" },
      { label: "Practitioner network", href: "/our-people" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

/** Routes whose first section is plain ivory, so the header starts solid. */
export const plainHeaderRoutes = ["/", "/sound", "/yoga", "/experiences", "/retreats", "/retreats/malta", "/our-people", "/contact", "/privacy", "/terms", "/credits"];

/** Every public route, used by the sitemap and by the end-to-end tests. */
export const publicRoutes = [
  "/",
  "/yoga",
  "/retreats",
  "/retreats/malta",
  "/sound",
  "/experiences",
  "/experiences/meditation",
  "/our-story",
  "/our-people",
  "/malta",
  "/private-experiences",
  "/contact",
  "/privacy",
  "/terms",
  "/credits",
] as const;

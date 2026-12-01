import manifest from "./images.json";

/**
 * All photography on the preview is licensed stock imagery. It is illustrative
 * and never depicts an actual STHIRA retreat, venue, teacher or guest.
 * Sources and licences: IMAGE_CREDITS.md and src/content/images.json.
 */
export type SiteImage = {
  file: string;
  width: number;
  height: number;
  alt: string;
  photographer: string;
  photographerUrl: string;
  sourceUrl: string;
  source: string;
  licence: string;
  licenceUrl: string;
  location: string | null;
  focal: string;
};

export type ImageSlot =
  | "hero-home"
  | "philosophy"
  | "exp-yoga"
  | "exp-sound"
  | "exp-meditation"
  | "exp-breath"
  | "exp-retreat"
  | "malta-coast"
  | "malta-street"
  | "malta-countryside"
  | "malta-sea"
  | "day-1"
  | "day-2"
  | "day-3"
  | "private"
  | "about"
  | "sound-2"
  | "meditation-2"
  | "yoga-2"
  | "yoga-3"
  | "contact";

const images = manifest as Partial<Record<string, SiteImage>>;

export function getImage(slot: ImageSlot): SiteImage | null {
  return images[slot] ?? null;
}

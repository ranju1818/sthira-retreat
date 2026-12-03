import manifest from "./images.json";
import { editorialImages } from "./editorial-images";

/**
 * The stock photography in this manifest is licensed and illustrative
 * and never depicts an actual STHIRA retreat, venue, teacher or guest.
 * Sources and licences: the /credits page, IMAGE_CREDITS.md and images.json.
 */
export type SiteImage = {
  file: string;
  width: number;
  height: number;
  alt: string;
  /** File title on the source site, used in attribution. */
  title: string;
  photographer: string;
  photographerUrl: string;
  sourceUrl: string;
  source: string;
  licence: string;
  licenceUrl: string;
  /** What was changed from the original, as CC licences require us to say. */
  changes: string;
  location: string | null;
  focal: string;
};

export type ImageSlot =
  | keyof typeof editorialImages
  | "hero-home"
  | "hero-alt-1"
  | "hero-alt-2"
  | "philosophy"
  | "exp-yoga"
  | "exp-sound"
  | "exp-meditation"
  | "exp-breath"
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
  | "yoga-3"
  | "contact";

const images = manifest as Partial<Record<string, SiteImage>>;

export function getImage(slot: ImageSlot): Pick<SiteImage, "file" | "alt" | "focal"> | null {
  if (Object.hasOwn(editorialImages, slot)) {
    return editorialImages[slot as keyof typeof editorialImages];
  }
  return images[slot] ?? null;
}

/** Every image in use, for the public credits page. */
export function getAllImages(): SiteImage[] {
  return Object.values(images).filter((image): image is SiteImage => Boolean(image));
}

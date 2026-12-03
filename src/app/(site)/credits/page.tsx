import type { Metadata } from "next";
import { PlainHero } from "@/components/sections";
import { getAllImages } from "@/content/images";

export const metadata: Metadata = {
  title: "Image credits",
  description:
    "Photographers, sources and licences for the stock photography used on this preview. The images are illustrative and do not show our retreats, teachers or guests.",
  alternates: { canonical: "/credits" },
};

export default function CreditsPage() {
  const images = getAllImages();

  return (
    <>
      <PlainHero
        label="Credits"
        title="Image credits"
        lede="This preview pairs original AI-generated editorial illustrations with licensed stock photography. Neither shows our retreats, venues, teachers or guests."
      />
      <section className="section-tight">
        <div className="shell">
          <p className="max-w-[68ch] text-ink-soft">
            Each stock photograph is used under the licence shown and has been resized, and in some cases cropped, from the
            original. Where an image is under a Creative Commons ShareAlike licence, our adapted version is available
            under the same licence. Thank you to the photographers.
          </p>
          <p className="mt-5 max-w-[68ch] text-ink-soft">
            The homepage coast and the three practice still lifes were generated for this preview. The coast is inspired
            by Malta and does not document a specific location.
          </p>
          <p className="mt-5 max-w-[68ch] text-ink-soft">
            The two silent background videos, of still water and of a floating blossom, are free hero backgrounds from
            MotionSites. They are generated footage used for atmosphere and do not show Malta or a retreat venue. The
            singing bowl tone is synthesised in your browser and is not a recording.
          </p>
          <ul className="mt-12 grid gap-x-10 gap-y-8 border-t border-line pt-10 md:grid-cols-2">
            {images.map((image) => (
              <li key={image.file} className="border-b border-line pb-8 text-[0.9375rem]">
                <p className="font-serif text-[1.3rem] leading-snug">{image.alt}</p>
                <dl className="mt-3 space-y-1 text-ink-soft">
                  <div className="flex gap-2">
                    <dt className="shrink-0">Photograph:</dt>
                    <dd className="min-w-0 break-words">
                      <a href={image.sourceUrl} className="link" rel="noopener noreferrer" target="_blank">
                        {image.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>{" "}
                      by{" "}
                      <a href={image.photographerUrl} className="link" rel="noopener noreferrer" target="_blank">
                        {image.photographer}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0">Licence:</dt>
                    <dd>
                      <a href={image.licenceUrl} className="link" rel="noopener noreferrer license" target="_blank">
                        {image.licence}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0">Changes:</dt>
                    <dd>{image.changes}</dd>
                  </div>
                  {image.location ? (
                    <div className="flex gap-2">
                      <dt className="shrink-0">Location:</dt>
                      <dd>{image.location}</dd>
                    </div>
                  ) : null}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

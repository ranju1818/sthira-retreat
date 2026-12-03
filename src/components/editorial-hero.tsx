import { ArrowLink, ButtonLink, Photo } from "@/components/ui";

/** The homepage leads with the place, without obscuring it under text. */
export function EditorialHero() {
  return (
    <section aria-labelledby="home-title" className="border-b border-line bg-ivory pt-[4.5rem]">
      <div className="shell grid gap-8 pb-8 pt-10 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] md:items-center md:gap-10 md:pb-12 md:pt-12 lg:gap-16 lg:pb-16 lg:pt-16">
        <div className="min-w-0 md:pb-8">
          <p className="label mb-5 text-terracotta-deep">Anāhata Sound × Sthira Yoga</p>
          <h1 id="home-title" className="font-serif text-[clamp(3.2rem,7.3vw,7.4rem)] font-medium leading-[0.89] tracking-[-0.037em] text-olive-deep [text-wrap:initial]">
            Where movement meets <em className="block font-medium text-terracotta-deep">stillness.</em>
          </h1>
          <p className="mt-6 max-w-[36ch] text-base text-ink-soft lg:mt-8 lg:text-lg">
            Sound journeys, yoga and small-group retreats in Malta. Explore either practice on its own, or experience them together.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4 lg:mt-9">
            <ButtonLink href="/retreats" className="min-h-12">Retreats</ButtonLink>
            <div className="flex flex-wrap gap-x-5 gap-y-3">
              <ArrowLink href="/sound" className="min-h-11">Anāhata Sound</ArrowLink>
              <ArrowLink href="/yoga" className="min-h-11">Sthira Yoga</ArrowLink>
            </div>
          </div>
        </div>

        <figure className="min-w-0">
          <Photo
            slot="editorial-dawn"
            sizes="(min-width: 1344px) 656px, (min-width: 768px) 49vw, 94vw"
            priority
            className="aspect-[4/3] md:aspect-[4/5] lg:aspect-[6/5]"
          />
          <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.75rem] text-ink-soft">
            <span className="label text-terracotta-deep">Malta · Mediterranean</span>
            <span>Illustration inspired by the Maltese coast</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

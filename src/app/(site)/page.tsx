import { ArrowLink, ButtonLink, Photo, SectionHeading, StatusTag } from "@/components/ui";
import { CtaBand, PageHero, PeopleList, ProgrammeOverview } from "@/components/sections";
import { ExperienceIndex } from "@/components/experience-index";
import { Reveal } from "@/components/reveal";
import { experienceDetails, retreatsIndexEntry } from "@/content/experiences";
import { programme } from "@/content/retreat";
import { site } from "@/content/site";
import { getPublishedExperiences, getRetreat, getVisiblePractitioners } from "@/lib/content";

const bespokeAudiences = [
  { title: "Private visitors", body: "A single session or a few days of practice while you are in Malta." },
  { title: "Couples", body: "Time set aside for two, at a pace you choose together." },
  { title: "Visiting yoga groups", body: "Teachers bringing students to Malta, with local support for the programme." },
  { title: "Organisations", body: "Small team days built around movement, breath and rest." },
];

export default async function HomePage() {
  const [retreat, experiences, people] = await Promise.all([
    getRetreat("malta"),
    getPublishedExperiences(),
    getVisiblePractitioners(),
  ]);

  // Merge admin-managed titles with the editorial detail kept in code.
  const indexItems = [
    ...experienceDetails
      .map((detail) => {
        const managed = experiences.find((e) => e.slug === detail.slug);
        return managed ? { ...detail, title: managed.title } : null;
      })
      .filter((item) => item !== null),
    ...(retreat ? [retreatsIndexEntry] : []),
  ].map((item) => ({
    slug: item.slug,
    title: item.title,
    line: item.line,
    href: item.href,
    photo: <Photo slot={item.image} sizes="(min-width: 1024px) 36vw, 78vw" className="h-full w-full" />,
  }));

  const organisation = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    description: site.description,
    slogan: site.tagline,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }} />

      <PageHero
        tall
        image="hero-home"
        title={
          <>
            Return to what <em className="font-normal italic">grounds</em> you.
          </>
        }
        lede="Curated yoga, sound and stillness in Malta. Small retreats and private practice, shaped with care."
      >
        <ButtonLink href="/retreats" variant="light">
          Explore retreats
        </ButtonLink>
        <ButtonLink href="/yoga" variant="outline-light" arrow={false}>
          Discover STHIRA Yoga
        </ButtonLink>
      </PageHero>

      {/* Philosophy */}
      <section className="section">
        <div className="shell grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="label mb-6 text-terracotta-deep">The STHIRA philosophy</p>
              <h2 className="display-1">
                Steady, <em className="font-normal italic">and at ease.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-10 max-w-[56ch] space-y-5 lg:ml-[16%]">
                <p className="lede">
                  Sthira is a Sanskrit word for what is steady, stable and grounded. In the Yoga Sutras, Patanjali pairs
                  it with sukha, ease, in a single line on how to practise.
                </p>
                <p className="text-ink-soft">
                  We take that line as a way of working. Enough structure to feel held, enough softness to stay open. It
                  shapes how we teach, how we plan a retreat and how many people we invite into a room.
                </p>
                <div className="pt-3">
                  <ArrowLink href="/about">Read our philosophy</ArrowLink>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-24">
            <Reveal delay={0.15}>
              <Photo slot="philosophy" sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/5]" />
              <figure className="mt-7">
                <blockquote className="font-serif text-[1.75rem] italic leading-[1.25]" lang="sa-Latn">
                  sthira sukham āsanam
                </blockquote>
                <figcaption className="mt-3 text-[0.9375rem] text-ink-soft">
                  “Posture should be steady and comfortable.” Yoga Sutras of Patanjali, 2.46
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Experiences */}
      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Yoga, sound, breath and stillness."
              lede="Each can be practised on its own. Together they form the rhythm of a STHIRA retreat."
              className="mb-14 lg:mb-20"
            />
          </Reveal>
          <ExperienceIndex items={indexItems} />
        </div>
      </section>

      {retreat ? (
        <>
          {/* The Malta retreat */}
          <section className="on-dark bg-olive text-ivory">
            <div className="grid lg:grid-cols-2">
              <Photo slot="malta-coast" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] bg-olive-deep lg:aspect-auto lg:min-h-[44rem]" />
              <div className="flex items-center px-[clamp(1.25rem,4vw,3.5rem)] py-20 lg:px-[clamp(3rem,6vw,6rem)] lg:py-28">
                <Reveal>
                  <div className="mb-6 flex flex-wrap items-center gap-4">
                    <p className="label text-sand">The Malta retreat</p>
                    {retreat.confirmation === "proposed" ? <StatusTag tone="light">Proposed</StatusTag> : null}
                  </div>
                  <h2 className="display-2">{retreat.title}</h2>
                  <p className="lede mt-6 max-w-[48ch] text-ivory/85">
                    Our flagship retreat is planned as three days of yoga, breath, meditation and sound for a small
                    group. The intention is simple: arrive, slow down and leave steadier than you came.
                  </p>
                  <dl className="mt-10 grid max-w-xl gap-x-10 gap-y-6 border-t border-line-dark pt-8 sm:grid-cols-2">
                    {[
                      { term: "Format", value: retreat.duration },
                      { term: "Setting", value: retreat.location },
                      { term: "Group", value: retreat.group_size },
                      { term: "Dates and price", value: "To be confirmed" },
                    ].map((fact) => (
                      <div key={fact.term}>
                        <dt className="label text-sand">{fact.term}</dt>
                        <dd className="mt-2 text-ivory/90">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5">
                    <ButtonLink href="/retreats/malta" variant="light">
                      View the retreat
                    </ButtonLink>
                    <ArrowLink href="/contact?type=retreat">Register interest</ArrowLink>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* Three days */}
          <section className="section">
            <div className="shell">
              <Reveal>
                <SectionHeading
                  title="A journey through three days"
                  lede="A proposed programme. Sessions may change as the venue and practitioners are confirmed."
                  className="mb-14 lg:mb-20"
                />
              </Reveal>
              <ProgrammeOverview days={programme} />
            </div>
          </section>
        </>
      ) : null}

      {/* People */}
      {people.length > 0 ? (
        <section className="section bg-ivory-deep">
          <div className="shell">
            <Reveal>
              <SectionHeading
                title="The people behind the experiences"
                lede="STHIRA brings together a small number of practitioners, each working in their own discipline. Collaborations marked as proposed are still being agreed."
                className="mb-12 lg:mb-16"
              />
            </Reveal>
            <PeopleList people={people} />
            <div className="mt-10">
              <ArrowLink href="/our-people">Meet our people</ArrowLink>
            </div>
          </div>
        </section>
      ) : null}

      {/* Why Malta */}
      <section className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="grid grid-cols-5 items-end gap-4 sm:gap-6 lg:col-span-7">
            <Reveal className="col-span-3">
              <Photo slot="malta-street" sizes="(min-width: 1024px) 34vw, 60vw" className="aspect-[3/4]" />
            </Reveal>
            <Reveal delay={0.12} className="col-span-2">
              <Photo slot="malta-sea" sizes="(min-width: 1024px) 22vw, 40vw" className="aspect-[4/5]" />
            </Reveal>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-10">
            <Reveal>
              <p className="label mb-6 text-terracotta-deep">Why Malta</p>
              <h2 className="display-2">Clear light, old stone, open sea.</h2>
              <p className="mt-6 text-ink-soft">
                Malta sits in the middle of the Mediterranean, small enough that the coast, the countryside and the old
                cities are never far apart. It gives a short retreat room to breathe.
              </p>
              <dl className="mt-9 border-t border-line">
                {[
                  { term: "Arriving", value: "Direct flights from many European cities" },
                  { term: "Language", value: "English is an official language" },
                  { term: "Best seasons", value: "Spring and autumn" },
                ].map((fact) => (
                  <div key={fact.term} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                    <dt className="label shrink-0 text-ink-soft">{fact.term}</dt>
                    <dd className="text-right">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-9">
                <ArrowLink href="/malta">Plan your visit</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Bespoke */}
      <section className="bg-ivory-deep">
        <div className="grid lg:grid-cols-12">
          <div className="section px-[clamp(1.25rem,4vw,3.5rem)] lg:col-span-7 lg:pl-[max(clamp(1.25rem,4vw,3.5rem),calc((100vw-84rem)/2+3.5rem))] lg:pr-20">
            <Reveal>
              <SectionHeading
                title="Shaped around you."
                lede="Not every experience belongs on a calendar. We plan private sessions and small programmes for people who would like something of their own."
              />
            </Reveal>
            <div className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2">
              {bespokeAudiences.map((audience, index) => (
                <Reveal key={audience.title} delay={(index % 2) * 0.06}>
                  <div className="border-t border-charcoal/25 pt-5">
                    <h3 className="display-4">{audience.title}</h3>
                    <p className="mt-2 text-ink-soft">{audience.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-12">
              <ButtonLink href="/private-experiences" variant="outline">
                Plan a private experience
              </ButtonLink>
            </div>
          </div>
          <Photo slot="private" sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/3] lg:col-span-5 lg:aspect-auto" />
        </div>
      </section>

      <CtaBand
        title="Be the first to know."
        body="Retreat dates are not yet set. Register your interest and we’ll write to you when they are. There is no obligation and no payment."
        primary={{ label: "Register interest", href: "/contact?type=retreat" }}
      />
    </>
  );
}

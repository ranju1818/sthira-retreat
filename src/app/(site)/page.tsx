import { ArrowLink, ButtonLink, Photo, StatusTag } from "@/components/ui";
import { PeopleList } from "@/components/sections";
import {
  AmbientVideo,
  BreathPacer,
  DayJourney,
  ExperienceStack,
  HomeHero,
  SingingBowl,
  WordReveal,
  type StackItem,
} from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { experienceDetails } from "@/content/experiences";
import { programme } from "@/content/retreat";
import { site } from "@/content/site";
import { getPublishedExperiences, getRetreat, getVisiblePractitioners } from "@/lib/content";

const stackCopy: Record<string, { body: string; linkLabel: string }> = {
  yoga: {
    body: "Slow, breath-led movement. Strength where it steadies you, softness where it frees you.",
    linkLabel: "STHIRA Yoga",
  },
  sound: {
    body: "You lie down, close your eyes and listen while resonant instruments are played live.",
    linkLabel: "Sound experiences",
  },
  meditation: {
    body: "Guided sitting, kept simple. Something to rest attention on, and a way back when it wanders.",
    linkLabel: "Meditation",
  },
  breathwork: {
    body: "Pranayama, the breathing practices of yoga, introduced one careful step at a time.",
    linkLabel: "Breathwork",
  },
};

const bespokeAudiences = [
  { title: "Private visitors", body: "A single session or a few days of practice while you are in Malta." },
  { title: "Couples", body: "Time set aside for two, at a pace you choose together." },
  { title: "Visiting yoga groups", body: "Teachers bringing students to Malta, with local support." },
  { title: "Organisations", body: "Small team days built around movement, breath and rest." },
];

export default async function HomePage() {
  const [retreat, experiences, people] = await Promise.all([
    getRetreat("malta"),
    getPublishedExperiences(),
    getVisiblePractitioners(),
  ]);

  const stack: StackItem[] = experienceDetails
    .map((detail) => {
      const managed = experiences.find((e) => e.slug === detail.slug);
      const copy = stackCopy[detail.slug];
      if (!managed || !copy) return null;
      return {
        slug: detail.slug,
        title: managed.title,
        body: copy.body,
        href: detail.href,
        linkLabel: copy.linkLabel,
        photo: <Photo slot={detail.image} sizes="100vw" className="absolute inset-0 h-full w-full bg-olive-deep" />,
        extra: detail.slug === "sound" ? <SingingBowl /> : undefined,
      };
    })
    .filter((item) => item !== null);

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

      <HomeHero
        photo={
          <Photo
            slot="hero-home"
            sizes="(max-width: 640px) 170vw, (max-width: 1024px) 140vw, 100vw"
            priority
            className="absolute inset-0 h-full w-full bg-olive-deep"
          />
        }
        words={["Return", "to", "what", "grounds", "you."]}
        accent="grounds"
        lede="Curated yoga, sound and stillness in Malta. Small retreats and private practice, shaped with care."
      >
        <ButtonLink href="/retreats" variant="light">
          Explore retreats
        </ButtonLink>
        <ButtonLink href="/yoga" variant="outline-light" arrow={false}>
          Discover STHIRA Yoga
        </ButtonLink>
      </HomeHero>

      {/* One breath */}
      <section className="relative isolate flex min-h-[100dvh] items-center overflow-hidden bg-ivory">
        <AmbientVideo
          src="/media/still-water.mp4"
          poster="/media/still-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-ivory via-ivory/55 to-ivory/10" />
        <div className="shell flex flex-col items-center py-24 text-center">
          <Reveal>
            <h2 className="display-2 mx-auto max-w-[16ch] text-olive-deep">Before anything else, one breath.</h2>
            <p className="lede mx-auto mt-5 max-w-[44ch] text-charcoal">
              This is how every STHIRA session begins. Try it here, for as long as you like.
            </p>
          </Reveal>
          <div className="mt-12">
            <BreathPacer />
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="section">
        <div className="shell grid items-end gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <p className="label mb-8 text-terracotta-deep">The STHIRA philosophy</p>
            <WordReveal
              className="font-serif text-[clamp(1.9rem,4.2vw,3.75rem)] font-medium leading-[1.12] tracking-[-0.012em] text-olive-deep"
              text="Sthira is the Sanskrit word for what is steady, stable and grounded. Yoga pairs it with sukha, ease. Enough structure to feel held. Enough softness to stay open."
            />
            <div className="mt-10">
              <ArrowLink href="/about">Read our philosophy</ArrowLink>
            </div>
          </div>
          <figure className="lg:col-span-3 lg:col-start-10">
            <Reveal>
              <Photo slot="philosophy" sizes="(min-width: 1024px) 24vw, 100vw" className="aspect-[4/5]" />
              <blockquote className="mt-6 font-serif text-[1.6rem] italic leading-[1.25]" lang="sa-Latn">
                sthira sukham āsanam
              </blockquote>
              <figcaption className="mt-2 text-[0.9375rem] text-ink-soft">
                “Posture should be steady and comfortable.” Yoga Sutras of Patanjali, 2.46
              </figcaption>
            </Reveal>
          </figure>
        </div>
      </section>

      {/* Experiences */}
      {stack.length > 0 ? (
        <section aria-labelledby="experiences-heading">
          <div className="shell pb-14">
            <Reveal>
              <h2 id="experiences-heading" className="display-2 max-w-[18ch]">
                Four ways into stillness.
              </h2>
              <p className="lede mt-5 max-w-[50ch] text-ink-soft">
                Each can be practised on its own. Together they form the rhythm of a STHIRA retreat.
              </p>
            </Reveal>
          </div>
          <ExperienceStack items={stack} />
        </section>
      ) : null}

      {/* The Malta retreat */}
      {retreat ? (
        <section aria-labelledby="retreat-heading" className="bg-ivory">
          <div className="shell section-tight grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal>
                <div className="mb-6 flex flex-wrap items-center gap-4">
                  <p className="label text-terracotta-deep">The Malta retreat</p>
                  {retreat.confirmation === "proposed" ? <StatusTag>Proposed</StatusTag> : null}
                </div>
                <h2 id="retreat-heading" className="display-1">
                  {retreat.title}
                </h2>
                <p className="lede mt-6 max-w-[48ch] text-ink-soft">
                  Yoga, breath, meditation and sound for a small group. Arrive, slow down and leave steadier than you
                  came. Scroll through the three days.
                </p>
              </Reveal>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-6 lg:col-span-4 lg:col-start-9">
              {[
                { term: "Format", value: retreat.duration },
                { term: "Setting", value: retreat.location },
                { term: "Group", value: retreat.group_size },
                { term: "Dates and price", value: "To be confirmed" },
              ].map((fact) => (
                <div key={fact.term} className="border-t border-charcoal/25 pt-3">
                  <dt className="label text-ink-soft">{fact.term}</dt>
                  <dd className="mt-2 text-[0.9375rem]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <DayJourney
            days={programme.map((day) => ({
              day: day.day,
              title: day.title,
              intention: day.intention,
              moments: day.moments.map((moment) => moment.label),
              photo: <Photo slot={day.image} sizes="100vw" className="absolute inset-0 h-full w-full bg-olive-deep" />,
            }))}
          />
          <div className="shell flex flex-wrap items-center gap-x-8 gap-y-5 py-14">
            <ButtonLink href="/retreats/malta">View the retreat</ButtonLink>
            <ArrowLink href="/contact?type=retreat">Register interest</ArrowLink>
            <p className="basis-full text-[0.875rem] text-ink-soft">
              A proposed programme. Sessions may change as the venue and practitioners are confirmed.
            </p>
          </div>
        </section>
      ) : null}

      {/* People */}
      {people.length > 0 ? (
        <section className="section bg-ivory-deep">
          <div className="shell">
            <Reveal>
              <h2 className="display-2 mb-12 max-w-[16ch] lg:mb-16">The people who hold the space.</h2>
            </Reveal>
            <PeopleList people={people} detailed />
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
              <h2 className="display-2">Shaped around you.</h2>
              <p className="lede mt-6 max-w-[50ch] text-ink-soft">
                Not every experience belongs on a calendar. We plan private sessions and small programmes for people who
                would like something of their own.
              </p>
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

      {/* Closing */}
      <section className="on-dark relative isolate flex min-h-[86dvh] items-center overflow-hidden bg-olive-deep text-ivory">
        <AmbientVideo
          src="/media/blossom-water.mp4"
          poster="/media/blossom-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-olive-deep/70" />
        <div className="shell py-24 text-center">
          <Reveal>
            <h2 className="display-1 mx-auto max-w-[14ch]">Be the first to know.</h2>
            <p className="lede mx-auto mt-6 max-w-[46ch] text-ivory/90">
              Retreat dates are not yet set. Register your interest and we’ll write to you when they are. There is no
              obligation and no payment.
            </p>
            <div className="mt-10 flex justify-center">
              <ButtonLink href="/contact?type=retreat" variant="light">
                Register interest
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ArrowLink, ButtonLink, Photo, StatusTag } from "@/components/ui";
import { PartnerPair, PeopleList, PracticeDiptych } from "@/components/sections";
import { AmbientVideo, BreathPacer, CinematicHero, DayJourney, SingingBowl, WordReveal } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { brand, partnerSlugs, practiceList, practices } from "@/content/brand";
import { combinedFormats } from "@/content/experiences";
import { programme } from "@/content/retreat";
import { site } from "@/content/site";
import { getRetreat, getVisiblePractitioners } from "@/lib/content";

const bespokeAudiences = [
  { title: "Private visitors", body: "A yoga session, a sound journey, or a few days of both while you are in Malta." },
  { title: "Couples", body: "Time set aside for two, at a pace you choose together." },
  { title: "Visiting groups", body: "Teachers and hosts bringing people to Malta, with local support." },
  { title: "Organisations", body: "Small team days built around movement, sound and rest." },
];

const enquiryPaths = [
  { label: "Anāhata Sound", detail: "Sound journeys and sound for groups with George", href: "/contact?type=sound" },
  { label: "Sthira Yoga", detail: "Classes, private and group yoga with Ranjith", href: "/contact?type=private_yoga" },
  { label: "Yoga & Sound", detail: "Both practices in one session", href: "/contact?type=yoga_sound" },
  { label: "Retreats", detail: "Hear first when Malta dates are set", href: "/contact?type=retreat" },
  { label: "Private Experiences", detail: "Something planned for your own group", href: "/contact?type=private_experience" },
];

export default async function HomePage() {
  const [retreat, people] = await Promise.all([getRetreat("malta"), getVisiblePractitioners()]);
  const network = people.filter((person) => !partnerSlugs.includes(person.slug));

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

      {/* 1-2. Shared identity and hero */}
      <CinematicHero
        tall
        photo={
          // The opening frame of the film, so the page paints at once and the
          // moving picture takes over without a jump. Reduced motion keeps the still.
          <picture>
            <source media="(orientation: portrait)" srcSet="/media/hero-loop-portrait.jpg" />
            <img
              src="/media/hero-loop.jpg"
              alt=""
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full bg-olive-deep object-cover"
            />
          </picture>
        }
        film={{ src: "/media/hero-loop.mp4", portrait: "/media/hero-loop-portrait.mp4" }}
        label="Anāhata Sound × Sthira Yoga"
        title="Where movement meets stillness."
        accent={["stillness."]}
        lede="Two complementary practices brought together through a shared passion for meaningful yoga, sound and wellness experiences in Malta and beyond."
      >
        <ButtonLink href="/sound" variant="outline-light">
          Anāhata Sound
        </ButtonLink>
        <ButtonLink href="/yoga" variant="outline-light">
          Sthira Yoga
        </ButtonLink>
        <ButtonLink href="/retreats" variant="light">
          Retreats
        </ButtonLink>
      </CinematicHero>

      {/* Two words */}
      <section className="section">
        <div className="shell">
          <WordReveal
            className="max-w-[26ch] font-serif text-[clamp(1.9rem,4.2vw,3.75rem)] font-medium leading-[1.12] tracking-[-0.012em] text-olive-deep"
            text="Anāhata is the unstruck sound, the resonance of the heart. Sthira is Sanskrit for what is steady and grounded. One practice begins in listening, the other in movement. Both arrive at stillness."
          />
          <dl className="mt-16 grid gap-px border-y border-charcoal/25 bg-charcoal/25 sm:grid-cols-2">
            {practiceList.map((practice, index) => (
              <div key={practice.key} className={`bg-ivory py-8 ${index === 0 ? "sm:pr-10" : "sm:pl-10"}`}>
                <dt className="font-serif text-[clamp(3rem,7vw,5.5rem)] italic leading-[1.1] text-olive" lang="sa-Latn">
                  {practice.word}
                </dt>
                <dd className="mt-2 text-ink-soft">
                  {practice.wordMeaning} The name behind {practice.name}.
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-10">
            <ArrowLink href="/our-story">Read our story</ArrowLink>
          </div>
        </div>
      </section>

      {/* 3. Two standalone practices, equal */}
      <section aria-labelledby="practices-heading">
        <div className="shell pb-14">
          <Reveal>
            <h2 id="practices-heading" className="display-2 max-w-[18ch]">
              Two practices, each complete on its own.
            </h2>
            <p className="lede mt-5 max-w-[52ch] text-ink-soft">
              Come for sound. Come for yoga. Neither depends on the other, and each is led by the person who has made it
              their work.
            </p>
          </Reveal>
        </div>
        <PracticeDiptych
          items={[
            { practice: practices.sound, image: "sound-2" },
            { practice: practices.yoga, image: "exp-yoga" },
          ]}
        />
      </section>

      {/* One breath, one note */}
      <section className="on-dark relative isolate overflow-hidden bg-olive-deep text-ivory">
        <AmbientVideo
          src="/media/still-water.mp4"
          poster="/media/still-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-olive-deep/80" />
        <div className="shell section">
          <Reveal>
            <h2 className="display-2 mx-auto max-w-[18ch] text-center">Begin with one note, or one breath.</h2>
          </Reveal>
          <div className="mt-14 grid gap-16 md:grid-cols-2 md:gap-10">
            <div className="flex flex-col items-center md:pt-0">
              <SingingBowl size="large" />
            </div>
            <div className="flex flex-col items-center text-center">
              <BreathPacer tone="light" />
              <p className="mt-2 max-w-[34ch] text-[0.8125rem] text-ivory/75">
                How a Sthira Yoga session starts: four counts in, six counts out.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Yoga and sound together */}
      <section className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <Photo slot="yoga-3" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/3] lg:aspect-[4/5]" />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <h2 className="display-2 max-w-[14ch]">And when they meet.</h2>
              <p className="lede mt-6 max-w-[48ch] text-ink-soft">
                Combined sessions are planned by George and Ranjith together, so the movement prepares the listening and
                the sound completes the practice.
              </p>
            </Reveal>
            <ul className="mt-10">
              {combinedFormats.map((format, index) => (
                <li key={format.title}>
                  <Reveal delay={index * 0.06}>
                    <div className="grid gap-2 border-t border-charcoal/25 py-6 sm:grid-cols-[13rem_1fr] sm:gap-8">
                      <h3 className="display-4">{format.title}</h3>
                      <p className="text-ink-soft">{format.body}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
              <ButtonLink href="/experiences" variant="outline">
                Yoga and sound together
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* 5-6. The Malta retreat and its three days */}
      {retreat ? (
        <section aria-labelledby="retreat-heading" className="bg-ivory-deep">
          <div className="shell section-tight">
            <Reveal>
              <div className="mb-6 flex flex-wrap items-center gap-4">
                <p className="label text-terracotta-deep">{brand.retreatsCredit}</p>
                {retreat.confirmation === "proposed" ? <StatusTag>Proposed</StatusTag> : null}
              </div>
              <h2 id="retreat-heading" className="display-1">
                {retreat.title}
              </h2>
              <p className="lede mt-6 max-w-[52ch] text-ink-soft">
                Yoga and breath by day, sound in the evening, and one journey of sound entirely on its own. A small
                group, three days, and time left open.
              </p>
            </Reveal>
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
              {[
                { term: "Format", value: retreat.duration },
                { term: "Setting", value: retreat.location },
                { term: "Group", value: retreat.group_size },
                { term: "Dates and price", value: "To be confirmed" },
              ].map((fact) => (
                <div key={fact.term} className="border-t border-charcoal/25 pt-3">
                  <dt className="text-[0.8125rem] text-ink-soft">{fact.term}</dt>
                  <dd className="mt-1 text-[0.9375rem]">{fact.value}</dd>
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
            <p className="basis-full text-[0.875rem] text-ink-soft">
              A proposed programme. Sessions may change as the venue, dates and any additional facilitators are
              confirmed.
            </p>
          </div>
        </section>
      ) : null}

      {/* 7. Shared story */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <h2 className="display-2 mb-12 max-w-[20ch] lg:mb-16">Two people, developing this together.</h2>
          </Reveal>
          <PartnerPair />
          <div className="mt-10">
            <ArrowLink href="/our-story">Our story</ArrowLink>
          </div>
        </div>
      </section>

      {/* 8. Wider practitioner network */}
      <section className="section-tight border-y border-line bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <h2 className="display-3 max-w-[24ch]">A wider circle of practitioners.</h2>
            <p className="mt-5 max-w-[60ch] text-ink-soft">
              Meditation, pranayama, massage and other complementary practices may join particular retreats, led by
              independent practitioners. Each is named here only once they have agreed to it.
            </p>
          </Reveal>
          {network.length > 0 ? (
            <div className="mt-10">
              <PeopleList people={network} />
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            <ArrowLink href="/our-people">The practitioner network</ArrowLink>
          </div>
        </div>
      </section>

      {/* 9. Malta */}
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
              <h2 className="display-2">Clear light, old stone, open sea.</h2>
              <p className="mt-6 text-ink-soft">
                Malta sits in the middle of the Mediterranean, small enough that the coast, the countryside and the old
                cities are never far apart. It is home to both practices, and it gives a short retreat room to breathe.
              </p>
              <div className="mt-9">
                <ArrowLink href="/malta">Plan your visit</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 10. Private and bespoke */}
      <section className="bg-ivory-deep">
        <div className="grid lg:grid-cols-12">
          <div className="section px-[clamp(1.25rem,4vw,3.5rem)] lg:col-span-7 lg:pl-[max(clamp(1.25rem,4vw,3.5rem),calc((100vw-84rem)/2+3.5rem))] lg:pr-20">
            <Reveal>
              <h2 className="display-2">Shaped around you.</h2>
              <p className="lede mt-6 max-w-[50ch] text-ink-soft">
                Not every experience belongs on a calendar. Yoga, sound or both can be planned privately for people who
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
              <ArrowLink href="/private-experiences">Private experiences</ArrowLink>
            </div>
          </div>
          <Photo slot="private" sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/3] lg:col-span-5 lg:aspect-auto" />
        </div>
      </section>

      {/* 11. Shared enquiry journeys */}
      <section className="on-dark relative isolate overflow-hidden bg-olive-deep text-ivory" aria-labelledby="enquire-heading">
        <AmbientVideo
          src="/media/blossom-water.mp4"
          poster="/media/blossom-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-olive-deep/80" />
        <div className="shell section">
          <Reveal>
            <h2 id="enquire-heading" className="display-1 max-w-[12ch]">
              Where would you like to begin?
            </h2>
            <p className="lede mt-6 max-w-[48ch] text-ivory/90">
              Each enquiry goes to the practice it concerns. Nothing is booked or charged through this website.
            </p>
          </Reveal>
          <ul className="mt-12 border-t border-ivory/25">
            {enquiryPaths.map((path) => (
              <li key={path.href} className="border-b border-ivory/25">
                <Link
                  href={path.href}
                  className="group grid items-baseline gap-x-8 gap-y-1 py-6 transition-colors duration-200 hover:text-sand sm:grid-cols-[minmax(0,22rem)_1fr_auto]"
                >
                  <span className="display-3">{path.label}</span>
                  <span className="text-[0.9375rem] text-ivory/80">{path.detail}</span>
                  <ArrowRight
                    aria-hidden
                    size={20}
                    className="hidden transition-transform duration-200 ease-(--ease-soft) group-hover:translate-x-1 sm:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

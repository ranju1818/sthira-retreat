import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink, ButtonLink, Faq, Photo, SectionHeading, StatusTag } from "@/components/ui";
import { Breadcrumb, DefinitionGrid, PageHero, PartnerPair, PeopleList, ProposedNotice } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { DayJourney } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import {
  mayBeIncluded,
  notYetConfirmed,
  programme,
  retreatFaqs,
  suitability,
  underConsideration,
  whoItIsFor,
} from "@/content/retreat";
import { brand, partnerSlugs } from "@/content/brand";
import { getRetreat, getVisiblePractitioners } from "@/lib/content";

export const metadata: Metadata = {
  title: "Three days in Malta",
  description:
    "A proposed three-day retreat in Malta, developed together by Anāhata Sound and Sthira Yoga: yoga, breath, meditation and standalone sound journeys in a small group. Dates, venue and price are not yet confirmed.",
  alternates: { canonical: "/retreats/malta" },
};

export default async function MaltaRetreatPage() {
  const [retreat, people] = await Promise.all([getRetreat("malta"), getVisiblePractitioners()]);
  if (!retreat) notFound();

  const proposed = retreat.confirmation === "proposed";
  const network = people.filter((person) => !partnerSlugs.includes(person.slug));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: retreatFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <PageHero
        image="malta-coast"
        label="Anāhata Sound × Sthira Yoga"
        title={retreat.title}
        lede="Arrive and ground. Breathe and reconnect. Integrate and renew. A small-group retreat where yoga and sound each have their own place."
      >
        <ButtonLink href="#register" variant="light">
          Register interest
        </ButtonLink>
        <ButtonLink href="#programme" variant="outline-light" arrow={false}>
          See the programme
        </ButtonLink>
      </PageHero>

      {/* At a glance */}
      <section className="border-b border-line bg-ivory-deep">
        <div className="shell py-10">
          <div className="mb-8 [&_nav]:text-ink-soft">
            <Breadcrumb items={[{ label: "Retreats", href: "/retreats" }, { label: "Malta" }]} />
          </div>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { term: "Format", value: retreat.duration },
              { term: "Setting", value: retreat.location },
              { term: "Proposed group size", value: retreat.group_size },
              { term: "Dates and price", value: "Not yet confirmed" },
            ].map((fact) => (
              <div key={fact.term} className="border-t border-charcoal/25 pt-4">
                <dt className="label text-ink-soft">{fact.term}</dt>
                <dd className="mt-2 font-serif text-[1.35rem] leading-snug">{fact.value}</dd>
              </div>
            ))}
          </dl>
          {proposed ? (
            <div className="mt-9">
              <ProposedNotice>
                Everything on this page describes a proposed retreat. It is not yet available to book, and details may
                change before it is confirmed.
              </ProposedNotice>
            </div>
          ) : null}
        </div>
      </section>

      {/* Intention + who it is for */}
      <section className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal>
              <h2 className="display-2">Three days to slow down, properly.</h2>
              <div className="mt-8 max-w-[56ch] space-y-5">
                <p className="lede">{retreat.summary}</p>
                <p className="text-ink-soft">
                  The retreat is planned around a simple arc. The first day is for arriving. The second goes deeper into
                  breath, stillness and sound. The third gathers it together and looks towards home. Sound is led by
                  George and yoga by Ranjith, and the sound journeys are sessions in their own right: you can come to
                  them whether or not you join the movement.
                </p>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal delay={0.1}>
              <h2 className="display-3">Who it is for</h2>
              <ul className="mt-6 border-t border-line">
                {whoItIsFor.map((line) => (
                  <li key={line} className="flex gap-4 border-b border-line py-4">
                    <span aria-hidden className="mt-[0.8em] h-px w-5 shrink-0 bg-terracotta" />
                    {line}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Programme */}
      <section id="programme" className="scroll-mt-20 bg-ivory-deep">
        <div className="shell section-tight">
          <Reveal>
            <div className="flex flex-col gap-5">
              {proposed ? (
                <div>
                  <StatusTag>Proposed programme</StatusTag>
                </div>
              ) : null}
              <h2 className="display-1 max-w-[14ch]">The programme, day by day</h2>
              <p className="lede max-w-[52ch] text-ink-soft">
                Scroll through the three days. Session times are not fixed yet. The order shows how each day is intended
                to unfold.
              </p>
            </div>
          </Reveal>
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
        <div className="shell section-tight">
          <div className="grid gap-x-12 gap-y-12 lg:grid-cols-3">
            {programme.map((day) => (
              <Reveal key={day.day}>
                <p className="label text-terracotta-deep">{day.day}</p>
                <h3 className="display-3 mt-3">{day.title}</h3>
                <dl className="mt-6 border-t border-charcoal/25">
                  {day.moments.map((moment) => (
                    <div key={moment.label} className="border-b border-line py-4">
                      <dt className="font-medium">{moment.label}</dt>
                      <dd className="mt-1 text-[0.9375rem] text-ink-soft">{moment.detail}</dd>
                      {moment.lead !== "Open" ? (
                        <dd className={`mt-2 text-[0.8125rem] ${moment.lead === "Anāhata Sound" ? "text-terracotta-deep" : "text-olive"}`}>
                          {moment.lead === "Together" ? "George and Ranjith" : moment.lead}
                        </dd>
                      ) : null}
                    </div>
                  ))}
                </dl>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Facilitators */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Who leads the retreat"
              lede={`${brand.retreatsCredit}. Each leads their own practice throughout.`}
              className="mb-12"
            />
          </Reveal>
          <PartnerPair />
          {network.length > 0 ? (
            <div className="mt-16">
              <h3 className="display-3 mb-8">Additional practitioners</h3>
              <PeopleList people={network} />
            </div>
          ) : (
            <p className="mt-8 max-w-[64ch] text-[0.9375rem] text-ink-soft">
              Additional facilitators, for example for massage or other complementary sessions, are proposed and will be
              named here only once they have agreed.
            </p>
          )}
          <div className="mt-10">
            <ArrowLink href="/our-story">Our story</ArrowLink>
          </div>
        </div>
      </section>

      {/* Included / not confirmed */}
      <section className="on-dark bg-olive text-ivory">
        <div className="shell section grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <h2 className="display-2">What may be included</h2>
              <p className="mt-6 max-w-[46ch] text-ivory/80">
                The practice sessions below form the core of the proposed programme.
              </p>
              <ul className="mt-8 border-t border-line-dark">
                {mayBeIncluded.map((line) => (
                  <li key={line} className="border-b border-line-dark py-4">
                    {line}
                  </li>
                ))}
              </ul>
              <h3 className="label mt-12 font-sans text-sand">Under consideration</h3>
              <ul className="mt-5 space-y-3 text-ivory/80">
                {underConsideration.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.1}>
              <h2 className="display-2">What is not yet confirmed</h2>
              <p className="mt-6 max-w-[46ch] text-ivory/80">
                We would rather tell you what we don’t know than have you guess.
              </p>
              <dl className="mt-8 border-t border-line-dark">
                {notYetConfirmed.map((entry) => (
                  <div key={entry.item} className="grid gap-1 border-b border-line-dark py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                    <dt className="font-medium">{entry.item}</dt>
                    <dd className="text-ivory/80">{entry.note}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 max-w-[52ch] text-[0.9375rem] text-ivory/70">
                Retreat coordination is intended to be handled through Surf Creative Solutions, subject to final
                agreement.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Suitability */}
      <section className="section bg-ivory-deep">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading
                title="Accessibility and suitability"
                lede="Read this before you register interest. If anything is unclear, ask us."
              />
              <Photo slot="meditation-2" sizes="(min-width: 1024px) 30vw, 100vw" className="mt-10 hidden aspect-[4/3] lg:block" />
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <DefinitionGrid items={suitability} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading title="Questions" />
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={retreatFaqs} />
          </div>
        </div>
      </section>

      <EnquirySection
        id="register"
        title="Register your interest."
        body="Leave your details and we’ll write to you when dates, venue and price are confirmed. There is no obligation, and no payment is taken."
        type="retreat"
        sourcePath="/retreats/malta"
        submitLabel="Register interest"
      />
    </>
  );
}

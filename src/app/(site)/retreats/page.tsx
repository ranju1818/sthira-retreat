import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLink, ButtonLink, Photo, SectionHeading, StatusTag } from "@/components/ui";
import { CtaBand, DefinitionGrid, PageHero, Statement } from "@/components/sections";
import { Reveal } from "@/components/reveal";
import { getPublishedRetreats } from "@/lib/content";

export const metadata: Metadata = {
  title: "Retreats",
  description:
    "STHIRA Retreats: a proposed three-day retreat in Malta, bespoke private retreats, and international programmes in development.",
  alternates: { canonical: "/retreats" },
};

const principles = [
  {
    title: "Small by design",
    body: "Groups are kept small so that teaching stays personal and the days stay quiet.",
  },
  {
    title: "More than one practice",
    body: "Yoga, breath, meditation and sound each do something different. A retreat lets them work together.",
  },
  {
    title: "Space left open",
    body: "Rest is planned in, not squeezed out. Every day leaves room to do nothing at all.",
  },
  {
    title: "Honest about the details",
    body: "We publish what is confirmed and say plainly what is not. Nothing is sold through this website.",
  },
];

const inDevelopment = [
  {
    title: "Private retreats",
    status: "By enquiry",
    body: "A retreat planned for your own group, family or team, in Malta. Shaped around your dates and what you’d like to practise.",
    href: "/private-experiences",
    link: "Private experiences",
  },
  {
    title: "International retreats",
    status: "In development",
    body: "Programmes outside Malta are being explored. Nothing is scheduled yet.",
  },
  {
    title: "India",
    status: "Future",
    body: "A retreat in India, closer to the roots of the practice, is a long-term intention. There are no dates or details to share yet.",
  },
];

export default async function RetreatsPage() {
  const retreats = await getPublishedRetreats();

  return (
    <>
      <PageHero
        image="hero-alt-1"
        label="STHIRA Retreats"
        title="A few days, well spent."
        lede="Small retreats that bring yoga, breath, meditation and sound together, with room left for rest."
      >
        <ButtonLink href="/contact?type=retreat" variant="light">
          Register interest
        </ButtonLink>
      </PageHero>

      <Statement text="A few people, a few days and more than one practice. Enough is planned to hold you. Enough is left open to rest." />

      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="How we plan a retreat"
              lede="STHIRA Retreats is new. These are the principles every programme is being built on."
              className="mb-14"
            />
          </Reveal>
          <DefinitionGrid items={principles} />
        </div>
      </section>

      {retreats.map((retreat) => (
        <section key={retreat.slug} className="on-dark bg-olive text-ivory">
          <div className="grid lg:grid-cols-2">
            <div className="flex items-center px-[clamp(1.25rem,4vw,3.5rem)] py-20 lg:order-1 lg:px-[clamp(3rem,6vw,6rem)] lg:py-28">
              <Reveal>
                <div className="mb-6 flex flex-wrap items-center gap-4">
                  <p className="label text-sand">Flagship retreat</p>
                  {retreat.confirmation === "proposed" ? <StatusTag tone="light">Proposed</StatusTag> : null}
                </div>
                <h2 className="display-2">
                  <Link href={`/retreats/${retreat.slug}`}>{retreat.title}</Link>
                </h2>
                <p className="lede mt-6 max-w-[48ch] text-ivory/85">{retreat.summary}</p>
                <dl className="mt-10 grid max-w-xl gap-x-10 gap-y-6 border-t border-line-dark pt-8 sm:grid-cols-3">
                  {[
                    { term: "Format", value: retreat.duration },
                    { term: "Setting", value: retreat.location },
                    { term: "Group", value: retreat.group_size },
                  ].map((fact) => (
                    <div key={fact.term}>
                      <dt className="label text-sand">{fact.term}</dt>
                      <dd className="mt-2 text-ivory/90">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-11">
                  <ButtonLink href={`/retreats/${retreat.slug}`} variant="light">
                    View the retreat
                  </ButtonLink>
                </div>
              </Reveal>
            </div>
            <Photo
              slot="day-3"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[4/3] bg-olive-deep lg:order-2 lg:aspect-auto lg:min-h-[40rem]"
            />
          </div>
        </section>
      ))}

      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading title="Also taking shape" className="mb-12" />
          </Reveal>
          <ul className="border-t border-line">
            {inDevelopment.map((item, index) => (
              <li key={item.title} className="border-b border-line">
                <Reveal delay={index * 0.05}>
                  <div className="grid gap-4 py-9 md:grid-cols-12 md:gap-10">
                    <div className="md:col-span-5">
                      <h3 className="display-3">{item.title}</h3>
                      <div className="mt-4">
                        <StatusTag tone="neutral">{item.status}</StatusTag>
                      </div>
                    </div>
                    <div className="md:col-span-6 md:col-start-7">
                      <p className="prose-measure text-ink-soft">{item.body}</p>
                      {item.href ? (
                        <div className="mt-5">
                          <ArrowLink href={item.href}>{item.link}</ArrowLink>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title="Hear when dates are set."
        body="Register your interest and we’ll write to you first. There is no obligation and no payment."
        primary={{ label: "Register interest", href: "/contact?type=retreat" }}
      />
    </>
  );
}

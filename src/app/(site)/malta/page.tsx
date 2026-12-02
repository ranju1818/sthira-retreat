import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLink, Photo, SectionHeading } from "@/components/ui";
import { CtaBand, DefinitionGrid, PageHero, Statement } from "@/components/sections";
import { Reveal } from "@/components/reveal";
import { maltaReasons, nearby, visitorFacts } from "@/content/malta";

export const metadata: Metadata = {
  title: "Why Malta",
  description:
    "Why Sthira Yoga and Anāhata Sound are based in Malta, and what to know before you visit: getting there, language, seasons and places to see around a retreat.",
  alternates: { canonical: "/malta" },
};

export default function MaltaPage() {
  return (
    <>
      <PageHero
        image="malta-sea"
        label="The destination"
        title="Malta, at the centre of the sea."
        lede="A small island country south of Sicily, with clear light, limestone cities and water in every direction."
      />

      <Statement text="A small island at the centre of the Mediterranean. Clear light, honey-coloured stone and water in every direction." />

      <section className="section">
        <div className="shell grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <h2 className="display-2">A place that slows you down.</h2>
              <p className="lede mt-8 max-w-[46ch] text-ink-soft">
                Both practices are based in Malta, and the island suits a short retreat. Distances are small and the days are
                bright. The landscape asks you to walk, swim and look.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <DefinitionGrid items={maltaReasons} />
          </div>
        </div>
      </section>

      {/* Image sequence */}
      <section aria-label="Photographs of Malta" className="pb-[clamp(4.5rem,10vw,9rem)]">
        <div className="shell grid grid-cols-12 items-end gap-4 sm:gap-6">
          <Reveal className="col-span-12 sm:col-span-7">
            <Photo slot="malta-coast" sizes="(min-width: 640px) 56vw, 100vw" className="aspect-[3/2]" />
          </Reveal>
          <Reveal delay={0.1} className="col-span-6 sm:col-span-5">
            <Photo slot="malta-street" sizes="(min-width: 640px) 40vw, 50vw" className="aspect-[3/4]" />
          </Reveal>
          <Reveal className="col-span-6 sm:col-span-5 sm:col-start-2">
            <Photo slot="malta-countryside" sizes="(min-width: 640px) 40vw, 50vw" className="aspect-[4/3] max-sm:aspect-[3/4]" />
          </Reveal>
        </div>
        <p className="shell mt-6 text-[0.8125rem] text-ink-soft">
          Photographs show Malta and Gozo. They are stock images, not a retreat venue.{" "}
          <Link href="/credits" className="link">
            Image credits
          </Link>
        </p>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading
                title="Good to know"
                lede="Practical notes for visitors. Always check official travel advice for your own country before you book."
              />
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={0.1}>
              <dl className="border-t border-charcoal/25">
                {visitorFacts.map((fact) => (
                  <div key={fact.label} className="grid gap-1 border-b border-charcoal/25 py-5 sm:grid-cols-[11rem_1fr] sm:gap-8">
                    <dt className="label pt-1 text-ink-soft">{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Around a retreat"
              lede="If you can, stay a day or two longer. These are easy to reach from most parts of the island."
              className="mb-14"
            />
          </Reveal>
          <DefinitionGrid items={nearby} />
          <p className="mt-12 max-w-[64ch] text-[0.9375rem] text-ink-soft">
            The retreat venue has not been confirmed, so we can’t yet say how far each of these will be. We’ll include
            directions and travel suggestions when it is.
          </p>
          <div className="mt-8">
            <ArrowLink href="/retreats/malta">The Malta retreat</ArrowLink>
          </div>
        </div>
      </section>

      <CtaBand
        title="Planning a trip to Malta?"
        body="Tell us when you’re coming. We can let you know what may be possible while you’re here."
        primary={{ label: "Enquire", href: "/contact" }}
        secondary={{ label: "Private experiences", href: "/private-experiences" }}
      />
    </>
  );
}

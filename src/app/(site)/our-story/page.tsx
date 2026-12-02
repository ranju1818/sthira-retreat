import type { Metadata } from "next";
import { ArrowLink, Photo, SectionHeading } from "@/components/ui";
import { CtaBand, DefinitionGrid, PageHero, PartnerPair, ProposedNotice, Statement } from "@/components/sections";
import { Reveal } from "@/components/reveal";
import { brand, practiceList, sharedOfferings } from "@/content/brand";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Anāhata Sound and Sthira Yoga: two independent practices in Malta, led by George Attard and Ranjith, developing shared retreats and wellness experiences together.",
  alternates: { canonical: "/our-story" },
};

const values = [
  {
    title: "Two practices, kept whole",
    body: "Yoga is taught as yoga and sound is offered as sound. Each keeps its own name, its own lead and its own way of working.",
  },
  {
    title: "Small numbers",
    body: "A teacher should be able to see everyone, and a room should be quiet enough to hear. Groups stay small on purpose.",
  },
  {
    title: "Plain speaking",
    body: "We don’t promise outcomes or make health claims. We describe what is offered and let you decide.",
  },
  {
    title: "Nothing claimed before it is agreed",
    body: "Dates, venues, prices and people are shown as proposed until they are confirmed by everyone they involve.",
  },
];

export default function OurStoryPage() {
  return (
    <>
      <PageHero
        image="malta-countryside"
        label="Our story"
        title="Two practices. One shared vision."
        accent={["One", "shared", "vision."]}
      />

      <Statement text="One practice works with sound. The other works with movement and breath. They reach the same stillness from different directions, so we are planning something together." />

      {/* The two people */}
      <section className="section pt-0">
        <div className="shell">
          <PartnerPair />
        </div>
      </section>

      {/* The two words */}
      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Two Sanskrit words"
              lede="Each practice carries a name that says what it is for. Neither was chosen to match the other, and they sit together well."
              className="mb-14"
            />
          </Reveal>
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {practiceList.map((practice, index) => (
              <Reveal key={practice.key} delay={index * 0.08}>
                <div className="border-t border-charcoal/25 pt-8">
                  <p className="font-serif text-[clamp(3.5rem,7vw,6rem)] italic leading-[1.1] text-olive" lang="sa-Latn">
                    {practice.word}
                  </p>
                  <p className="mt-4 max-w-[44ch] text-ink-soft">
                    {practice.key === "yoga"
                      ? "Steady, stable, grounded. In the Yoga Sutras, Patanjali asks that posture be steady and comfortable: sthira sukham āsanam. Sthira Yoga starts there."
                      : "The unstruck sound: a resonance that needs nothing to strike it, traditionally placed at the heart. Anāhata Sound takes its name, and its intention, from it."}
                  </p>
                  <div className="mt-6">
                    <ArrowLink href={practice.href}>{practice.name}</ArrowLink>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What is shared */}
      <section className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <Photo slot="about" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/5]" />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <h2 className="display-2">What we are building together</h2>
              <p className="lede mt-6 max-w-[50ch] text-ink-soft">
                Each practice continues on its own. The retreats and shared experiences are the part we develop jointly,
                as equals.
              </p>
              <ul className="mt-10 grid gap-x-12 sm:grid-cols-2">
                {sharedOfferings.map((line) => (
                  <li key={line} className="flex gap-4 border-t border-charcoal/25 py-4">
                    <span aria-hidden className="mt-[0.8em] h-px w-4 shrink-0 bg-terracotta" />
                    {line}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                <ArrowLink href="/retreats">Retreats</ArrowLink>
                <ArrowLink href="/experiences">Yoga and sound together</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading title="What we hold to" className="mb-14" />
          </Reveal>
          <DefinitionGrid items={values} />
        </div>
      </section>

      {/* Where we are now */}
      <section className="section">
        <div className="shell">
          <div className="max-w-[64ch]">
            <Reveal>
              <h2 className="display-2">Where we are now</h2>
              <div className="mt-8 space-y-5 text-ink-soft">
                <p>
                  This is the beginning. Both practices are already at work in Malta in their own right. The first
                  shared retreat is being planned, and its dates, venue and price are not yet confirmed.
                </p>
                <p>
                  Other practitioners may join particular programmes. They form a wider network and are introduced
                  separately, each with their own agreement.
                </p>
              </div>
              {brand.isProposal ? (
                <div className="mt-9">
                  <ProposedNotice>
                    The name {brand.name} and the way the two practices are presented here are a proposal for both
                    partners to review. No legal or commercial structure has been agreed, and the identity may change.
                  </ProposedNotice>
                </div>
              ) : null}
              <div className="mt-9 flex flex-wrap gap-x-10 gap-y-4">
                <ArrowLink href="/our-people">The practitioner network</ArrowLink>
                <ArrowLink href="/malta">Why Malta</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand
        title="Come and practise with us."
        body="Yoga, sound, or both. Tell us which, and the right person will reply."
        primary={{ label: "Enquire", href: "/contact" }}
      />
    </>
  );
}

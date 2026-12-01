import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui";
import { CtaBand, DefinitionGrid, PeopleList, PlainHero } from "@/components/sections";
import { Reveal } from "@/components/reveal";
import { getVisiblePractitioners } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our people",
  description:
    "The teachers and collaborating practitioners behind STHIRA. Proposed collaborations are shown as proposed until each practitioner has agreed.",
  alternates: { canonical: "/our-people" },
};

const commitments = [
  {
    title: "Independent practitioners",
    body: "Collaborators run their own practices. Working with STHIRA on a retreat or session does not change that.",
  },
  {
    title: "Named only with permission",
    body: "Nobody is presented as part of a STHIRA programme until they have agreed to it. Until then they are shown as proposed.",
  },
  {
    title: "Qualifications checked",
    body: "Practitioner qualifications and insurance will be reviewed before anyone leads a session at a STHIRA event.",
  },
];

export default async function OurPeoplePage() {
  const people = await getVisiblePractitioners();

  return (
    <>
      <PlainHero
        label="Our people"
        title="A small circle of practitioners."
        lede="STHIRA is led by its founder, who teaches the yoga. Around that sit a few independent practitioners in sound, meditation and breath, invited to collaborate on retreats and private experiences."
      />

      <section className="section-tight">
        <div className="shell">
          {people.length > 0 ? (
            <PeopleList people={people} detailed />
          ) : (
            <p className="lede max-w-[52ch] text-ink-soft">
              Introductions to our teachers and collaborators will be published here soon.
            </p>
          )}
          <p className="mt-10 max-w-[64ch] text-[0.9375rem] text-ink-soft">
            Portraits and full biographies will be added once each person has approved their own introduction. We don’t
            use stock photographs to stand in for real people.
          </p>
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="How we work with collaborators"
              lede="Additional qualified practitioners, including yoga teachers, massage practitioners and other wellness professionals, may join future programmes on the same terms."
              className="mb-14"
            />
          </Reveal>
          <DefinitionGrid items={commitments} columns={3} />
        </div>
      </section>

      <CtaBand
        title="Would you like to collaborate?"
        body="We’re glad to hear from qualified practitioners and from venues in Malta."
        primary={{ label: "Propose a partnership", href: "/contact?type=partnership" }}
      />
    </>
  );
}

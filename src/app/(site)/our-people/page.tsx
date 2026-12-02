import type { Metadata } from "next";
import { ArrowLink, SectionHeading } from "@/components/ui";
import { CtaBand, DefinitionGrid, PeopleList, PlainHero } from "@/components/sections";
import { Reveal } from "@/components/reveal";
import { partnerSlugs, partners, practices } from "@/content/brand";
import { getVisiblePractitioners } from "@/lib/content";

export const metadata: Metadata = {
  title: "Practitioner network",
  description:
    "The wider network of independent wellness practitioners who may join Sthira Yoga and Anāhata Sound on particular retreats. Each is shown as proposed until they have agreed.",
  alternates: { canonical: "/our-people" },
};

const commitments = [
  {
    title: "Independent practitioners",
    body: "Everyone in the network runs their own practice. Joining a retreat or a session does not change that.",
  },
  {
    title: "Named only with permission",
    body: "Nobody is presented as part of a programme until they have agreed to it. Until then they are shown as proposed.",
  },
  {
    title: "Qualifications checked",
    body: "Practitioner qualifications and insurance will be reviewed before anyone leads a session at one of our events.",
  },
];

export default async function OurPeoplePage() {
  const people = await getVisiblePractitioners();
  const network = people.filter((person) => !partnerSlugs.includes(person.slug));

  return (
    <>
      <PlainHero
        label="Practitioner network"
        title="A wider circle of practitioners."
        lede="Beyond yoga and sound, some retreats may include meditation, pranayama, massage and other complementary practices, led by independent practitioners."
      />

      <section className="section-tight">
        <div className="shell">
          <h2 className="display-3">The two practices at the centre</h2>
          <dl className="mt-8 grid gap-px border-y border-charcoal/25 bg-charcoal/25 sm:grid-cols-2">
            {partners.map((partner, index) => (
              <div key={partner.slug} className={`bg-ivory py-7 ${index === 0 ? "sm:pr-10" : "sm:pl-10"}`}>
                <dt className="display-4">{partner.name}</dt>
                <dd className="mt-1 text-ink-soft">
                  {partner.role}. Leads {practices[partner.practice].name}.
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <ArrowLink href="/our-story">Our story</ArrowLink>
          </div>

          <h2 className="display-3 mt-20">The wider network</h2>
          {network.length > 0 ? (
            <div className="mt-8">
              <PeopleList people={network} detailed />
            </div>
          ) : (
            <p className="lede mt-6 max-w-[56ch] text-ink-soft">
              No one is listed yet. Introductions will be published here as each practitioner agrees to be named.
            </p>
          )}
          <p className="mt-10 max-w-[64ch] text-[0.9375rem] text-ink-soft">
            Portraits and biographies are added only once each person has approved their own introduction. We don’t use
            stock photographs to stand in for real people.
          </p>
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading title="How we work with the network" className="mb-14" />
          </Reveal>
          <DefinitionGrid items={commitments} columns={3} />
        </div>
      </section>

      <CtaBand
        title="Would you like to work with us?"
        body="We’re glad to hear from qualified practitioners and from venues in Malta."
        primary={{ label: "Propose a partnership", href: "/contact?type=partnership" }}
      />
    </>
  );
}

import type { Metadata } from "next";
import { ArrowLink, ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { CtaBand, PageHero, Statement } from "@/components/sections";
import { ExperienceStack, SingingBowl } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { experienceDetails, stackCopy } from "@/content/experiences";
import { getPublishedExperiences } from "@/lib/content";

export const metadata: Metadata = {
  title: "Experiences",
  description:
    "Yoga, sound journeys, meditation and breathwork with STHIRA in Malta. Practised on their own, combined in a private session, or brought together on retreat.",
  alternates: { canonical: "/experiences" },
};

export default async function ExperiencesPage() {
  const managed = await getPublishedExperiences();
  const items = experienceDetails
    .map((detail) => {
      const row = managed.find((m) => m.slug === detail.slug);
      return row ? { ...detail, title: row.title, summary: row.summary } : null;
    })
    .filter((item) => item !== null);

  return (
    <>
      <PageHero
        image="meditation-2"
        label="Experiences"
        title="Different ways into stillness."
        lede="Movement, sound, breath and sitting each open a different door. Try one, or let us bring several together."
      />

      <Statement text="Movement, sound, sitting and breath. Each opens a different door into the same quiet room." />

      <ExperienceStack
        items={items.map((item) => ({
          slug: item.slug,
          title: item.title,
          body: stackCopy[item.slug]?.body ?? item.summary,
          href: item.href,
          linkLabel: `About ${item.title.toLowerCase()}`,
          photo: <Photo slot={item.image} sizes="100vw" className="absolute inset-0 h-full w-full bg-olive-deep" />,
          extra: item.slug === "sound" ? <SingingBowl /> : undefined,
        }))}
      />

      <section className="section bg-ivory-deep">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal>
              <SectionHeading
                title="Brought together"
                lede="On retreat, these practices are sequenced across three days. In a private session, they can be combined in an afternoon: yoga that closes with sound, or breath that settles into meditation."
              />
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
                <ButtonLink href="/retreats/malta">View the retreat</ButtonLink>
                <ArrowLink href="/private-experiences">Private experiences</ArrowLink>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal delay={0.1}>
              <p className="border-t border-charcoal/25 pt-6 text-ink-soft">
                Sessions are led by STHIRA and by collaborating practitioners working in their own disciplines. Some
                collaborations are still proposed. Yoga, breathwork, meditation and sound are offered as wellbeing
                practices and are not medical treatment.
              </p>
              <div className="mt-6">
                <ArrowLink href="/our-people">Our people</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand
        title="Not sure where to begin?"
        body="Tell us a little about yourself and what you’re hoping for. We’ll suggest a starting point."
        primary={{ label: "Enquire", href: "/contact" }}
      />
    </>
  );
}

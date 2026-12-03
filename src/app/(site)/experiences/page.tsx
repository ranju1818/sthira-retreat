import type { Metadata } from "next";
import { ArrowLink, ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { DefinitionGrid, PageHero, Statement } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { ExperienceStack, SingingBowl } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { combinedFormats, experienceDetails, stackCopy } from "@/content/experiences";
import { getPublishedExperiences } from "@/lib/content";

export const metadata: Metadata = {
  title: "Yoga and sound together",
  description:
    "Combined yoga and sound experiences in Malta, planned together by Anāhata Sound and Sthira Yoga. Movement first, then listening, with meditation and breath alongside.",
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
        editorial
        image="editorial-together"
        label="Yoga & Sound"
        title="Movement, then listening."
        lede="Combined experiences planned by George and Ranjith together. Each practice also stands alone, and you can choose either."
      />

      <Statement text="Yoga steadies the body and the breath. Sound gives the mind somewhere to rest. Put in that order, each makes the other easier." />

      <section className="section pt-0">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Ways to combine them"
              lede="Each combined session is planned by both practices, so neither is an add-on to the other."
              className="mb-14"
            />
          </Reveal>
          <DefinitionGrid items={combinedFormats} columns={3} />
          <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4">
            <ArrowLink href="/sound">Anāhata Sound on its own</ArrowLink>
            <ArrowLink href="/yoga">Sthira Yoga on its own</ArrowLink>
          </div>
        </div>
      </section>

      <div className="shell pb-12">
        <h2 className="display-2 max-w-[18ch]">The practices involved.</h2>
      </div>

      <ExperienceStack
        items={items.map((item) => ({
          slug: item.slug,
          title: item.title,
          body: stackCopy[item.slug]?.body ?? item.summary,
          href: item.href,
          linkLabel: stackCopy[item.slug]?.linkLabel ?? item.title,
          photo: <Photo slot={item.image} sizes="100vw" className="absolute inset-0 h-full w-full bg-olive-deep" />,
          extra: item.slug === "sound" ? <SingingBowl /> : undefined,
        }))}
      />

      <section className="section bg-ivory-deep">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal>
              <SectionHeading
                title="On retreat, and in private"
                lede="On retreat the practices are sequenced across three days, and sound also has a journey to itself. In a private session they can be combined in an afternoon."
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
                Sound is led by George Attard of Anāhata Sound. Yoga, meditation and breath are led by Ranjith of Sthira
                Yoga. Yoga, breathwork, meditation and sound are offered as wellbeing practices and are not medical
                treatment.
              </p>
              <div className="mt-6">
                <ArrowLink href="/our-story">Our story</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <EnquirySection
        id="enquire-yoga-sound"
        title="Ask about yoga and sound."
        body="Tell us roughly who it is for and when. George and Ranjith will reply together."
        type="yoga_sound"
        sourcePath="/experiences"
        surface="ivory"
      />
    </>
  );
}

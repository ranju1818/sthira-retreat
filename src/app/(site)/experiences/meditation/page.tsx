import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink, ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { Breadcrumb, DefinitionGrid, PageHero, PeopleList } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { AmbientVideo, BreathPacer } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { breathPractices, meditationPractices } from "@/content/experiences";
import { getPublishedExperiences, getVisiblePractitioners } from "@/lib/content";

export const metadata: Metadata = {
  title: "Meditation and breathwork",
  description:
    "Guided meditation and pranayama with STHIRA in Malta. Simple sitting practices and traditional breathing techniques, introduced gradually and always optional.",
  alternates: { canonical: "/experiences/meditation" },
};

export default async function MeditationPage() {
  const [experiences, people] = await Promise.all([getPublishedExperiences(), getVisiblePractitioners()]);
  const meditation = experiences.find((e) => e.slug === "meditation");
  const breathwork = experiences.find((e) => e.slug === "breathwork");
  if (!meditation && !breathwork) notFound();
  const guides = people.filter((p) => p.slug === "founder");

  return (
    <>
      <PageHero
        image="day-3"
        focal="32% 50%"
        title="Meditation and breath"
        lede="Two of the quietest practices in yoga, and often the ones people take home with them."
      >
        <ButtonLink href="#enquire-meditation" variant="light">
          Enquire
        </ButtonLink>
      </PageHero>

      {meditation ? (
        <section className="section">
          <div className="shell">
            <div className="mb-12 [&_nav]:text-ink-soft">
              <Breadcrumb items={[{ label: "Experiences", href: "/experiences" }, { label: "Meditation and breath" }]} />
            </div>
            <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <Reveal>
                  <Photo slot="exp-meditation" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/5]" />
                </Reveal>
              </div>
              <div className="lg:col-span-6 lg:col-start-7 lg:pt-8">
                <Reveal>
                  <h2 className="display-2">{meditation.title}</h2>
                  <div className="mt-8 max-w-[56ch] space-y-5">
                    <p className="lede">{meditation.summary}</p>
                    <p className="text-ink-soft">
                      Meditation here is taught plainly. There is no need to empty the mind or sit in a particular way.
                      You are given something simple to rest attention on, and guided back when it wanders, which it
                      will.
                    </p>
                  </div>
                </Reveal>
                <div className="mt-12">
                  <DefinitionGrid items={meditationPractices} />
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {breathwork ? (
        <section id="breath" className="section scroll-mt-20 bg-ivory-deep">
          <div className="shell grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Reveal>
                <h2 className="display-2">{breathwork.title}</h2>
                <div className="mt-8 max-w-[56ch] space-y-5">
                  <p className="lede">{breathwork.summary}</p>
                  <p className="text-ink-soft">
                    Pranayama is the fourth of the eight limbs of yoga described by Patanjali, following posture. In
                    practice it means learning to notice the breath, then to lengthen and steady it. We teach it
                    carefully and without hurry.
                  </p>
                </div>
              </Reveal>
              <div className="mt-12">
                <DefinitionGrid items={breathPractices} />
              </div>
              <p className="mt-10 max-w-[60ch] text-[0.9375rem] text-ink-soft">
                Breathing practices are not medical treatment, and some are unsuitable in pregnancy or with certain
                health conditions. Please check with your doctor if you are unsure, and tell us in conversation so we
                can offer an alternative.
              </p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <Reveal delay={0.1}>
                <Photo slot="meditation-2" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/3] lg:aspect-[4/5]" />
              </Reveal>
            </div>
          </div>
        </section>
      ) : null}

      <section className="relative isolate flex min-h-[90dvh] items-center overflow-hidden bg-ivory">
        <AmbientVideo
          src="/media/still-water.mp4"
          poster="/media/still-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-ivory via-ivory/55 to-ivory/10" />
        <div className="shell flex flex-col items-center py-24 text-center">
          <Reveal>
            <h2 className="display-2 mx-auto max-w-[16ch] text-olive-deep">Try one slow breath.</h2>
            <p className="lede mx-auto mt-5 max-w-[44ch] text-charcoal">
              In for four, out for six. A longer out-breath is where most people begin.
            </p>
          </Reveal>
          <div className="mt-12">
            <BreathPacer />
          </div>
        </div>
      </section>

      {guides.length > 0 ? (
        <section className="section">
          <div className="shell">
            <Reveal>
              <SectionHeading
                title="Who guides these sessions"
                lede="Meditation and breath are taught by Ranjith, on their own or woven into a yoga practice."
                className="mb-12"
              />
            </Reveal>
            <PeopleList people={guides} />
            <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <ArrowLink href="/retreats/malta">The Malta retreat</ArrowLink>
              <ArrowLink href="/experiences/sound">Sound experiences</ArrowLink>
            </div>
          </div>
        </section>
      ) : null}

      <EnquirySection
        id="enquire-meditation"
        title="Ask about meditation and breath."
        body="Sessions can be arranged privately, for a small group, or as part of a yoga practice."
        type="private_experience"
        sourcePath="/experiences/meditation"
      />
    </>
  );
}

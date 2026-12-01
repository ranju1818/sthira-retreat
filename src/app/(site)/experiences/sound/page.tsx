import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink, ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { Breadcrumb, DefinitionGrid, PageHero, PeopleList, ProposedNotice } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { AmbientVideo, SingingBowl } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { soundWhatToExpect } from "@/content/experiences";
import { getPublishedExperiences, getVisiblePractitioners } from "@/lib/content";

export const metadata: Metadata = {
  title: "Sound experiences",
  description:
    "Sound journeys with STHIRA in Malta: time to lie back and listen while resonant instruments are played live. Offered on retreat and in private sessions, in proposed collaboration with a sound practitioner.",
  alternates: { canonical: "/experiences/sound" },
};

const formats = [
  {
    title: "On retreat",
    body: "The proposed Malta retreat opens with an evening sound journey and closes with another.",
  },
  {
    title: "Yoga and sound",
    body: "A yoga practice that settles into live sound for the final rest.",
  },
  {
    title: "Private groups",
    body: "A sound session arranged for your own group, subject to the practitioner’s availability.",
  },
];

export default async function SoundPage() {
  const [experiences, people] = await Promise.all([getPublishedExperiences(), getVisiblePractitioners()]);
  const experience = experiences.find((e) => e.slug === "sound");
  if (!experience) notFound();
  const soundPeople = people.filter((p) => p.slug === "george-attard");

  return (
    <>
      <PageHero
        image="exp-sound"
        title={experience.title}
        lede="An hour or so with nothing to do but listen. Sound is played live, slowly, and the body is given time to rest."
      >
        <ButtonLink href="#enquire-sound" variant="light">
          Enquire
        </ButtonLink>
      </PageHero>

      <section className="section">
        <div className="shell">
          <div className="mb-12 [&_nav]:text-ink-soft">
            <Breadcrumb items={[{ label: "Experiences", href: "/experiences" }, { label: "Sound" }]} />
          </div>
          <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Reveal>
                <h2 className="display-2">Listening as a practice.</h2>
                <div className="mt-8 max-w-[56ch] space-y-5">
                  <p className="lede">{experience.summary}</p>
                  <p className="text-ink-soft">
                    In yoga, sound has long been used as a support for attention. A sound journey asks very little of
                    you. You lie down, close your eyes and follow what you hear. Many people find it an easy way into
                    stillness, especially if sitting meditation feels difficult.
                  </p>
                  <p className="text-ink-soft">
                    People experience sound differently, and we make no promises about what you will feel. What we can
                    offer is a quiet room, a skilled practitioner and time.
                  </p>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <Reveal delay={0.1}>
                <Photo slot="sound-2" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/3] lg:aspect-[4/5]" />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="on-dark relative isolate overflow-hidden bg-olive-deep text-ivory">
        <AmbientVideo
          src="/media/blossom-water.mp4"
          poster="/media/blossom-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-olive-deep/60" />
        <div className="shell section grid items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <Reveal>
              <h2 className="display-1">Hear it for a moment.</h2>
              <p className="lede mt-6 max-w-[44ch] text-ivory/90">
                One note, left to fade. Close your eyes and follow it until you can no longer tell whether it is still
                there.
              </p>
            </Reveal>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <SingingBowl />
          </div>
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading title="What to expect" className="mb-14" />
          </Reveal>
          <DefinitionGrid items={soundWhatToExpect} />
          <p className="mt-12 max-w-[64ch] text-[0.9375rem] text-ink-soft">
            Sound sessions can include strong resonance and sustained tones. If you are sensitive to sound, are pregnant
            or have a health condition, please speak to your doctor first and let us know in conversation. You are
            always free to move, cover your ears or step out.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="A proposed collaboration"
              lede="STHIRA does not run its own sound practice. We hope to offer sound journeys with an independent practitioner."
              className="mb-10"
            />
            <div className="mb-12 max-w-3xl">
              <ProposedNotice>
                This collaboration has not been confirmed. George’s own private sound sessions are separate from STHIRA
                and are booked directly with him.
              </ProposedNotice>
            </div>
          </Reveal>
          {soundPeople.length > 0 ? <PeopleList people={soundPeople} /> : null}
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading title="Where sound fits" className="mb-14" />
          </Reveal>
          <DefinitionGrid items={formats} columns={3} />
          <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4">
            <ArrowLink href="/retreats/malta">The Malta retreat</ArrowLink>
            <ArrowLink href="/experiences/meditation">Meditation and breath</ArrowLink>
          </div>
        </div>
      </section>

      <EnquirySection
        id="enquire-sound"
        title="Ask about sound."
        body="Tell us whether you’re interested in a retreat, a yoga and sound session, or something for a private group."
        type="private_experience"
        sourcePath="/experiences/sound"
      />
    </>
  );
}

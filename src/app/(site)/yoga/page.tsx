import type { Metadata } from "next";
import { ArrowLink, ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { DefinitionGrid, PageHero, Statement } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { Reveal } from "@/components/reveal";
import { yogaOfferings } from "@/content/experiences";

export const metadata: Metadata = {
  title: "Sthira Yoga",
  description:
    "Sthira Yoga, led by Ranjith in Malta. Steady, breath-led yoga in classes, private sessions, groups and programmes, taught with attention to the person in the room.",
  alternates: { canonical: "/yoga" },
};

const sessionShape = [
  { title: "Arrive", body: "A few minutes of stillness and breath, so practice starts from where you are today." },
  { title: "Move", body: "Postures linked with an easy breath. Strength where it steadies you, softness where it frees you." },
  { title: "Rest", body: "Time lying down at the end. It is part of the practice, not an extra." },
];

export default function YogaPage() {
  return (
    <>
      <PageHero
        editorial
        image="editorial-yoga"
        label="Sthira Yoga · Led by Ranjith"
        title="Practice that steadies."
        lede="Yoga taught slowly enough to feel, with the breath leading and the teaching shaped to the person in the room."
      >
        <ButtonLink href="#enquire-yoga">
          Enquire
        </ButtonLink>
      </PageHero>

      <Statement text="Yoga taught slowly enough to feel. The breath leads, the body follows, and the teaching meets you where you are today." />

      <section className="section">
        <div className="shell grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal>
              <h2 className="display-2">Effort and ease, held together.</h2>
              <div className="mt-8 max-w-[56ch] space-y-5">
                <p className="lede">
                  Sthira Yoga starts from one idea in the Yoga Sutras: a posture should be steady and it should be
                  comfortable. Neither on its own is enough.
                </p>
                <p className="text-ink-soft">
                  In practice that means clear, unhurried teaching and options for different bodies. You are encouraged
                  to work, and you are never pushed. Beginners are welcome, and so are people who have practised for
                  years.
                </p>
                <p className="text-ink-soft">
                  Sessions take place in Malta. Where and when is arranged with you when you enquire.
                </p>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal delay={0.1}>
              <Photo slot="yoga-3" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/5]" />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Ways to practise"
              lede="Choose the format that suits you. If you’re not sure, tell us a little about yourself and we’ll suggest one."
              className="mb-14"
            />
          </Reveal>
          <DefinitionGrid items={yogaOfferings} columns={3} />
        </div>
      </section>

      <section className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <Photo slot="exp-yoga" sizes="(min-width: 1024px) 38vw, 100vw" className="aspect-[4/5]" />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
            <Reveal>
              <SectionHeading title="The shape of a session" />
              <ol className="mt-10 border-t border-line">
                {sessionShape.map((step) => (
                  <li key={step.title} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[9rem_1fr] sm:gap-8">
                    <h3 className="display-4">{step.title}</h3>
                    <p className="text-ink-soft">{step.body}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-8 max-w-[56ch] text-[0.9375rem] text-ink-soft">
                Yoga is not medical treatment. If you are pregnant, injured or managing a health condition, please check
                with your doctor first, and let us know in conversation so the session can be adapted.
              </p>
              <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                <ArrowLink href="/experiences">Yoga and sound together</ArrowLink>
                <ArrowLink href="/experiences/meditation">Meditation and breath</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <EnquirySection
        id="enquire-yoga"
        title="Ask about yoga."
        body="Tell Ranjith what you’re looking for: a private session, a group, a class or a programme. The reply will say what is possible and when."
        type="private_yoga"
        sourcePath="/yoga"
      />
    </>
  );
}

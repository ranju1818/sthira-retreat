import type { Metadata } from "next";
import { ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { DefinitionGrid, PageHero, Statement } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Private experiences",
  description:
    "Bespoke yoga, sound and wellness experiences in Malta for private visitors, couples, visiting groups and organisations. Planned by enquiry with Sthira Yoga and Anāhata Sound.",
  alternates: { canonical: "/private-experiences" },
};

const audiences = [
  {
    title: "Private visitors",
    body: "You’re in Malta for a few days and would like to practise or to listen. A single yoga session, a sound journey, or a short series across your visit.",
  },
  {
    title: "Couples",
    body: "Practice for two, planned around how each of you moves and what you’d like from the time. Often chosen to mark an occasion, or simply to slow down together.",
  },
  {
    title: "Visiting groups",
    body: "For teachers, studios and hosts bringing people to Malta. We can support your programme with yoga, sound journeys or breath sessions, and practical knowledge of the island.",
  },
  {
    title: "Organisations",
    body: "Small team days and offsites built around movement, sound and rest. Designed for mixed abilities and for people who have never practised.",
  },
];

const process = [
  { title: "Enquire", body: "Tell us who you are, roughly when, and how many people. A few lines is enough." },
  { title: "Talk", body: "We’ll reply by email and arrange a short conversation to understand what you’d like." },
  { title: "Proposal", body: "You receive a written outline: what we suggest, whether Ranjith, George or both would lead it, and what it would cost." },
  { title: "Confirm", body: "Nothing is booked until you have agreed the proposal in writing." },
];

export default function PrivateExperiencesPage() {
  return (
    <>
      <PageHero
        image="private"
        label="Private experiences"
        title="Something of your own."
        lede="Yoga, sound or both, planned privately in Malta around your dates, your group and what you’d like from the time."
      >
        <ButtonLink href="#enquire-private" variant="light">
          Enquire
        </ButtonLink>
      </PageHero>

      <Statement text="Tell us who you are, when you are here and whether you are drawn to movement, to sound or to both. We shape the rest around you." />

      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Who we plan for"
              lede="Every private experience starts with a conversation. These are the people we most often expect to hear from."
              className="mb-14"
            />
          </Reveal>
          <DefinitionGrid items={audiences} />
        </div>
      </section>

      <section className="bg-ivory-deep">
        <div className="grid lg:grid-cols-12">
          <Photo slot="exp-meditation" sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/3] lg:col-span-5 lg:aspect-auto" />
          <div className="section px-[clamp(1.25rem,4vw,3.5rem)] lg:col-span-7 lg:pl-20 lg:pr-[max(clamp(1.25rem,4vw,3.5rem),calc((100vw-84rem)/2+3.5rem))]">
            <Reveal>
              <SectionHeading
                title="What it can include"
                lede="A private experience can be yoga alone, sound alone, or the two together. Yoga is led by Ranjith and sound by George."
              />
              <ul className="mt-10 grid gap-x-12 border-t border-charcoal/25 sm:grid-cols-2">
                {[
                  "Private or group yoga",
                  "A sound journey for your group",
                  "Yoga that settles into live sound",
                  "Guided meditation and pranayama",
                  "A half day or full day of practice",
                  "A private retreat over several days",
                ].map((line) => (
                  <li key={line} className="border-b border-charcoal/25 py-4">
                    {line}
                  </li>
                ))}
              </ul>
              <p className="mt-8 max-w-[58ch] text-[0.9375rem] text-ink-soft">
                We don’t currently arrange accommodation, flights or transfers. If your plans need them, tell us and
                we’ll be clear about what we can and can’t help with.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading title="How it works" className="mb-14" />
          </Reveal>
          <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((step, index) => (
              <li key={step.title}>
                <Reveal delay={index * 0.06}>
                  <div className="border-t border-charcoal/25 pt-6">
                    <h3 className="display-3">{step.title}</h3>
                    <p className="mt-3 text-ink-soft">{step.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <EnquirySection
        id="enquire-private"
        title="Tell us what you have in mind."
        body="Share as much or as little as you like. We’ll come back to you with questions and ideas."
        type="private_experience"
        sourcePath="/private-experiences"
      />
    </>
  );
}

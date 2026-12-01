import type { Metadata } from "next";
import { ArrowLink, Photo, SectionHeading } from "@/components/ui";
import {
  CtaBand,
  DefinitionGrid,
  PageHero,
  Statement,
} from "@/components/sections";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "STHIRA takes its name from the Sanskrit for steady, stable and grounded. A yoga and retreat practice in Malta, rooted in stillness and open to transformation.",
  alternates: { canonical: "/about" },
};

const offerings = [
  {
    title: "STHIRA Yoga",
    body: "Classes, private teaching and small group sessions, with meditation, breath and sound collaborations alongside.",
    href: "/yoga",
    link: "STHIRA Yoga",
  },
  {
    title: "STHIRA Retreats",
    body: "A three-day retreat in Malta, private retreats by arrangement, and international programmes in development.",
    href: "/retreats",
    link: "STHIRA Retreats",
  },
];

const values = [
  {
    title: "Authentic practice",
    body: "We teach yoga as a whole practice of posture, breath and attention, with respect for where it comes from.",
  },
  {
    title: "Small numbers",
    body: "Teaching changes when a teacher can see everyone. We keep groups small on purpose.",
  },
  {
    title: "Plain speaking",
    body: "We don’t promise outcomes or make health claims. We describe what we offer and let you decide.",
  },
  {
    title: "Care in the details",
    body: "Where you practise, who leads and how the day is paced all matter. We take time over each.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="malta-countryside"
        label="About STHIRA"
        title="Rooted in stillness. Open to transformation."
        accent={["Open", "to", "transformation."]}
      />

      <Statement text="Steadiness without ease becomes rigid. Ease without steadiness drifts. Practice is the daily work of holding both." />

      <section className="section">
        <div className="shell grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <p
                className="font-serif text-[clamp(4rem,9vw,7.5rem)] italic leading-none text-olive"
                lang="sa-Latn"
              >
                sthira
              </p>
              <p className="mt-5 text-ink-soft">
                Sanskrit. Steady, stable, grounded.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={0.1}>
              <div className="max-w-[60ch] space-y-6">
                <p className="lede">
                  In the Yoga Sutras, Patanjali describes posture in three
                  words: sthira sukham āsanam. Posture should be steady, and it
                  should be comfortable. It is one of the shortest instructions
                  in yoga and one of the hardest to live by.
                </p>
                <p className="text-ink-soft">
                  STHIRA was founded on that idea. We believe that when people
                  are given a steady place to stand, change tends to follow on
                  its own. So we don’t sell transformation. We offer good
                  teaching, quiet surroundings, time, and the company of a few
                  other people doing the same thing.
                </p>
                <p className="text-ink-soft">
                  We are based in Malta and we work with yoga, sound, breath,
                  meditation, movement, stillness and the outdoors. Human
                  connection matters as much as any technique.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="One identity, two offerings"
              className="mb-14"
            />
          </Reveal>
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {offerings.map((offering, index) => (
              <Reveal key={offering.title} delay={index * 0.08}>
                <div className="border-t border-charcoal/25 pt-8">
                  <h3 className="display-2">{offering.title}</h3>
                  <p className="lede mt-5 max-w-[42ch] text-ink-soft">
                    {offering.body}
                  </p>
                  <div className="mt-7">
                    <ArrowLink href={offering.href}>{offering.link}</ArrowLink>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <Photo
                slot="about"
                sizes="(min-width: 1024px) 38vw, 100vw"
                className="aspect-[4/5]"
              />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <SectionHeading title="What we hold to" className="mb-12" />
            </Reveal>
            <DefinitionGrid items={values} />
          </div>
        </div>
      </section>

      <section className="section bg-ivory-deep">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading title="Where we are now" />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.1}>
              <div className="max-w-[60ch] space-y-5 text-ink-soft">
                <p>
                  STHIRA is at the beginning. Yoga teaching is where it starts.
                  The first retreat is being planned, and its dates, venue and
                  price are not yet confirmed.
                </p>
                <p>
                  STHIRA is led by Ranjith, a certified yoga, meditation and
                  pranayama teacher from India, who teaches the practice at the
                  centre of every programme. A fuller introduction will be
                  published here before launch.
                </p>
                <p>
                  For now this website is a place to see what we’re building and
                  to tell us you’re interested. Nothing is sold here.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                <ArrowLink href="/our-people">Our people</ArrowLink>
                <ArrowLink href="/malta">Why Malta</ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand
        title="Come and practise with us."
        primary={{ label: "Enquire", href: "/contact" }}
        secondary={{ label: "Explore retreats", href: "/retreats" }}
      />
    </>
  );
}

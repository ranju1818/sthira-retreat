import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLink, ButtonLink, Photo, SectionHeading } from "@/components/ui";
import { CtaBand, PageHero } from "@/components/sections";
import { Reveal } from "@/components/reveal";
import { experienceDetails } from "@/content/experiences";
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
        image="exp-meditation"
        label="Experiences"
        title="Different ways into stillness."
        lede="Movement, sound, breath and sitting each open a different door. Try one, or let us bring several together."
      />

      <section className="section">
        <div className="shell space-y-24 md:space-y-32">
          {items.map((item, index) => (
            <Reveal key={item.slug}>
              <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
                <Link
                  href={item.href}
                  tabIndex={-1}
                  aria-hidden
                  className={`block lg:col-span-6 ${index % 2 === 1 ? "lg:order-2 lg:col-start-7" : ""}`}
                >
                  <Photo
                    slot={item.image}
                    sizes="(min-width: 1024px) 46vw, 100vw"
                    className={index % 2 === 1 ? "aspect-[4/3] lg:aspect-[5/4]" : "aspect-[4/3] lg:aspect-[4/5] lg:w-[84%]"}
                  />
                </Link>
                <div className={`lg:col-span-5 ${index % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                  <h2 className="display-1 max-md:text-[2.75rem]">{item.title}</h2>
                  <p className="lede mt-6 max-w-[44ch] text-ink-soft">{item.summary}</p>
                  <div className="mt-8">
                    <ArrowLink href={item.href}>About {item.title.toLowerCase()}</ArrowLink>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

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

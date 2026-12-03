import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ArrowLink, ButtonLink, Faq, Photo, SectionHeading } from "@/components/ui";
import { DefinitionGrid, PageHero } from "@/components/sections";
import { EnquirySection } from "@/components/enquiry-section";
import { AmbientVideo, SingingBowl } from "@/components/experience";
import { Reveal } from "@/components/reveal";
import { partners, practices } from "@/content/brand";
import { soundFaqs, soundOfferings, soundWhatToExpect, soundWithin } from "@/content/experiences";
import { getPublishedExperiences } from "@/lib/content";

const sound = practices.sound;
const george = partners.find((partner) => partner.practice === "sound")!;

export const metadata: Metadata = {
  title: "Anāhata Sound",
  description:
    "Anāhata Sound, led by George Attard in Malta. Standalone sound journeys, private sound sessions, group sound experiences and sound baths. No yoga required.",
  alternates: { canonical: "/sound" },
};

export default async function SoundPage() {
  const experiences = await getPublishedExperiences();
  const experience = experiences.find((e) => e.slug === "sound");
  if (!experience) notFound();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: soundFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <PageHero
        editorial
        image="editorial-sound"
        label={`${sound.name} · ${sound.leadLine}`}
        title="Sound, complete in itself."
        accent={["itself."]}
        lede="Sound journeys played live by George Attard. You lie down, close your eyes and listen. Nothing else is asked of you."
      >
        <ButtonLink href="#enquire-sound">
          Enquire about sound
        </ButtonLink>
        <a
          href={sound.externalUrl!}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex select-none items-center justify-center gap-3 whitespace-nowrap border border-charcoal/70 px-7 py-4 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] text-charcoal transition-colors duration-200 hover:bg-charcoal hover:text-ivory active:translate-y-px"
        >
          {sound.externalLabel}
          <ArrowUpRight aria-hidden size={15} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </PageHero>

      {/* The word and the practice */}
      <section className="section">
        <div className="shell grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="font-serif text-[clamp(3.5rem,8vw,6.5rem)] italic leading-[1.1] text-olive" lang="sa-Latn">
                {sound.word}
              </p>
              <p className="mt-4 max-w-[30ch] text-ink-soft">
                Sanskrit. The unstruck sound: the subtle resonance of the heart, the one that arises from within.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal delay={0.1}>
              <h2 className="display-2">Listening as a practice.</h2>
              <div className="mt-8 max-w-[58ch] space-y-5">
                <p className="lede">{experience.summary}</p>
                <p className="text-ink-soft">
                  A sound journey asks very little. There is no posture to hold and nothing to get right. You follow
                  what you hear, attention drifts and returns, and the body is given time to rest.
                </p>
                <p className="text-ink-soft">
                  Anāhata Sound is a practice in its own right. It sits beside Sthira Yoga, not behind it, and every
                  format below can be experienced without any yoga at all.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* George */}
      <section className="bg-ivory-deep">
        <div className="grid lg:grid-cols-12">
          <Photo slot="sound-2" sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/3] lg:col-span-5 lg:aspect-auto" />
          <div className="section px-[clamp(1.25rem,4vw,3.5rem)] lg:col-span-7 lg:pl-20 lg:pr-[max(clamp(1.25rem,4vw,3.5rem),calc((100vw-84rem)/2+3.5rem))]">
            <Reveal>
              <h2 className="display-2">{george.name}</h2>
              <p className="mt-3 text-ink-soft">{george.role}. Leads Anāhata Sound.</p>
              <div className="mt-8 max-w-[56ch] space-y-5">
                {george.intro.map((paragraph) => (
                  <p key={paragraph} className="lede">
                    {paragraph}
                  </p>
                ))}
                <p className="text-ink-soft">
                  George is developing these retreats and shared experiences together with Ranjith of Sthira Yoga. The
                  sound within them is George’s own work, shaped and led by George.
                </p>
              </div>
              {george.pendingNote ? (
                <p className="mt-6 max-w-[56ch] border-t border-charcoal/25 pt-5 text-[0.875rem] text-ink-soft">
                  {george.pendingNote} The photograph is illustrative stock imagery, not George or George’s instruments.
                </p>
              ) : null}
              <div className="mt-8">
                <ArrowLink href={sound.externalUrl!} external>
                  {sound.externalLabel}
                </ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* One note */}
      <section className="on-dark relative isolate overflow-hidden bg-olive-deep text-ivory">
        <AmbientVideo
          src="/media/blossom-water.mp4"
          poster="/media/blossom-water.jpg"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-olive-deep/65" />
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

      {/* Ways to experience sound */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading
              title="Ways to experience sound"
              lede="Five formats, each standing on its own. None of them involves yoga."
              className="mb-12"
            />
          </Reveal>
          <ul>
            {soundOfferings.map((offering, index) => (
              <li key={offering.title}>
                <Reveal delay={index * 0.04}>
                  <div className="grid gap-3 border-t border-charcoal/25 py-8 md:grid-cols-12 md:gap-10">
                    <h3 className="display-3 md:col-span-5">{offering.title}</h3>
                    <div className="md:col-span-6 md:col-start-7">
                      <p className="prose-measure text-ink-soft">{offering.body}</p>
                      {offering.note ? (
                        <div className="mt-4">
                          <ArrowLink href={`${sound.externalUrl}/book`} external>
                            {offering.note}
                          </ArrowLink>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="mt-6 border border-olive/30 bg-ivory-deep px-6 py-6 md:px-8">
            <h3 className="display-4">George’s private sessions stay with George.</h3>
            <p className="mt-3 max-w-[70ch] text-ink-soft">
              Anāhata with George has its own booking calendar, and it remains entirely independent of this website. We
              don’t copy, hold or change it. For an established private sound journey, book with George directly. For
              groups, retreats and anything bespoke, enquire below.
            </p>
          </div>
        </div>
      </section>

      {/* What to expect */}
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

      {/* Sound within retreats and with yoga */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <SectionHeading title="Where sound meets the rest" className="mb-12" />
          </Reveal>
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {soundWithin.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.08}>
                <div className="border-t border-charcoal/25 pt-8">
                  <h3 className="display-3">{item.title}</h3>
                  <p className="mt-4 max-w-[46ch] text-ink-soft">{item.body}</p>
                  <div className="mt-6">
                    <ArrowLink href={item.href}>{item.link}</ArrowLink>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-ivory-deep">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading title="Questions about sound" />
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={soundFaqs} />
          </div>
        </div>
      </section>

      <EnquirySection
        id="enquire-sound"
        title="Ask about sound."
        body="For group sound experiences, sound baths, sound on retreat or something bespoke. You don’t need to be interested in yoga."
        type="sound"
        sourcePath="/sound"
        surface="ivory"
        aside={
          <p className="mt-6 max-w-[44ch] text-[0.9375rem] text-ink-soft">
            Looking for a private sound journey with George?{" "}
            <a href={`${sound.externalUrl}/book`} className="link" target="_blank" rel="noopener noreferrer">
              Book at anahatawithgeorge.com
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        }
      />
    </>
  );
}

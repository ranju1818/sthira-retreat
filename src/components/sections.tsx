import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLink, ButtonLink, Photo, StatusTag, cx } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { AmbientVideo, CinematicHero, WordReveal } from "@/components/experience";
import type { ImageSlot } from "@/content/images";
import type { ProgrammeDay } from "@/content/retreat";
import { partners, practices, type Partner, type Practice } from "@/content/brand";
import type { ApprovalState, Practitioner } from "@/content/seed";

/* --------------------------------------------------------------- Page hero */

/** Full-bleed photographic hero used at the top of most pages. */
export function PageHero({
  image,
  label,
  title,
  accent,
  lede,
  children,
  tall = false,
  focal,
  editorial = false,
}: {
  image: ImageSlot;
  label?: string;
  title: string;
  /** Words of the title set in italic. */
  accent?: string[];
  lede?: string;
  children?: ReactNode;
  tall?: boolean;
  focal?: string;
  editorial?: boolean;
}) {
  if (editorial) {
    return (
      <section className="border-b border-line bg-ivory pt-[4.5rem]">
        <div className="shell grid gap-8 pb-9 pt-10 md:grid-cols-2 md:items-center md:gap-10 md:pb-12 md:pt-12 lg:gap-16 lg:pb-16 lg:pt-16">
          <div className="min-w-0">
            {label ? <p className="label mb-5 text-terracotta-deep">{label}</p> : null}
            <h1 className="display-hero-inner max-w-[13ch] text-olive-deep">
              {title.split(" ").map((word, index) => (
                <span key={index}>{index > 0 ? " " : null}{accent?.includes(word) ? <em className="text-terracotta-deep">{word}</em> : word}</span>
              ))}
            </h1>
            {lede ? <p className="lede mt-6 max-w-[40ch] text-ink-soft">{lede}</p> : null}
            {children ? <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">{children}</div> : null}
          </div>
          <Photo slot={image} focal={focal} sizes="(min-width: 1344px) 600px, (min-width: 768px) 47vw, 94vw" priority className="aspect-[4/3] md:aspect-[4/5] lg:aspect-[5/4]" />
        </div>
      </section>
    );
  }
  return (
    <CinematicHero
      photo={
        <Photo
          slot={image}
          // The hero crops a landscape photo to a tall viewport, so narrow screens need a wider source than 100vw.
          sizes="(max-width: 640px) 170vw, (max-width: 1024px) 140vw, 100vw"
          priority
          focal={focal}
          className="absolute inset-0 h-full w-full bg-olive-deep"
        />
      }
      title={title}
      accent={accent}
      label={label}
      lede={lede}
      tall={tall}
    >
      {children}
    </CinematicHero>
  );
}

/** Text-only hero for pages without a photograph (contact, policies, people). */
export function PlainHero({
  label,
  title,
  lede,
  children,
}: {
  label?: string;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-line pb-14 pt-36 md:pb-20 md:pt-44">
      <div className="shell">
        <div className="max-w-4xl">
          {label ? <p className="label mb-6 text-terracotta-deep">{label}</p> : null}
          <h1 className="display-1 max-md:text-[2.75rem]">{title}</h1>
          {lede ? <p className="lede mt-7 max-w-[56ch] text-ink-soft">{lede}</p> : null}
          {children}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- CTA band */

/** Closing invitation over slow footage of water. */
export function CtaBand({
  title,
  body,
  primary,
  secondary,
}: {
  title: ReactNode;
  body?: ReactNode;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="on-dark relative isolate flex min-h-[80dvh] items-center overflow-hidden bg-olive-deep text-ivory">
      <AmbientVideo
        src="/media/blossom-water.mp4"
        poster="/media/blossom-water.jpg"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-olive-deep/70" />
      <div className="shell py-24 text-center">
        <Reveal>
          <h2 className="display-1 mx-auto max-w-[15ch]">{title}</h2>
          {body ? <p className="lede mx-auto mt-6 max-w-[48ch] text-ivory/90">{body}</p> : null}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
            <ButtonLink href={primary.href} variant="light">
              {primary.label}
            </ButtonLink>
            {secondary ? <ArrowLink href={secondary.href}>{secondary.label}</ArrowLink> : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** A large statement that fills in word by word as it is scrolled. */
export function Statement({ text, label }: { text: string; label?: string }) {
  return (
    <section className="section">
      <div className="shell">
        {label ? <p className="label mb-8 text-terracotta-deep">{label}</p> : null}
        <WordReveal
          className="max-w-[24ch] font-serif text-[clamp(2rem,4.6vw,4.25rem)] font-medium leading-[1.1] tracking-[-0.014em] text-olive-deep"
          text={text}
        />
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Programme */

/** The three-day itinerary. Columns step down the page on large screens. */
export function ProgrammeOverview({ days }: { days: ProgrammeDay[] }) {
  const offsets = ["", "lg:mt-16", "lg:mt-32"];
  return (
    <ol className="grid gap-14 lg:grid-cols-3 lg:gap-10">
      {days.map((day, index) => (
        <li key={day.day} className={offsets[index] ?? ""}>
          <Reveal delay={index * 0.08}>
            <Photo slot={day.image} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/5] sm:aspect-[3/2] lg:aspect-[4/5]" />
            <p className="label mt-7 text-terracotta-deep">{day.day}</p>
            <h3 className="display-3 mt-3">{day.title}</h3>
            <p className="mt-4 text-ink-soft">{day.intention}</p>
            <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-[0.9375rem]">
              {day.moments.map((moment) => (
                <li key={moment.label} className="flex gap-3">
                  <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-terracotta" />
                  {moment.label}
                </li>
              ))}
            </ul>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/** Longer day-by-day schedule for the retreat page. */
export function ProgrammeDetail({ days }: { days: ProgrammeDay[] }) {
  return (
    <div className="space-y-20 md:space-y-28">
      {days.map((day, index) => (
        <Reveal key={day.day}>
          <article className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
            <div className={cx("lg:col-span-5", index % 2 === 1 && "lg:order-2 lg:col-start-8")}>
              <Photo slot={day.image} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] lg:aspect-[4/5]" />
            </div>
            <div className={cx("lg:col-span-6", index % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
              <p className="label text-terracotta-deep">{day.day}</p>
              <h3 className="display-2 mt-4">{day.title}</h3>
              <p className="lede mt-5 text-ink-soft">{day.intention}</p>
              <dl className="mt-9 border-t border-line">
                {day.moments.map((moment) => (
                  <div key={moment.label} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
                    <dt className="font-medium">{moment.label}</dt>
                    <dd className="text-ink-soft">{moment.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ People */

const approvalLabels: Record<ApprovalState, { text: string; tone: "proposed" | "confirmed" } | null> = {
  proposed: { text: "Proposed practitioner", tone: "proposed" },
  awaiting_approval: { text: "Awaiting confirmation", tone: "proposed" },
  approved: null,
};

/**
 * The two practices as one diptych: equal halves, the same structure, the same
 * type sizes. Neither panel is the lead. Stacks on small screens.
 */
export function PracticeDiptych({ items }: { items: { practice: Practice; image: ImageSlot; focal?: string }[] }) {
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-6 lg:gap-9">
      {items.map(({ practice, image, focal }, index) => (
        <article key={practice.key} className="grid content-start border border-line bg-ivory-deep">
          <Photo
            slot={image}
            focal={focal}
            sizes="(min-width: 1344px) 600px, (min-width: 768px) 46vw, 94vw"
            className="aspect-[4/3] md:aspect-[5/3]"
          />
          <Reveal delay={index * 0.06} className="px-6 pb-7 pt-6 sm:px-8 sm:pb-8 sm:pt-7 lg:px-10">
            <p className="label text-terracotta-deep">{practice.leadLine}</p>
            <h3 className="display-2 mt-3">{practice.name}</h3>
            <p className="mt-4 max-w-[42ch] text-ink-soft md:min-h-[3.4em]">{practice.summary}</p>
            <ul className="mt-5 grid gap-2 border-t border-line pt-5 text-[0.9375rem] text-ink-soft">
              {practice.offerings.map((offering) => (
                <li key={offering} className="flex items-center gap-3">
                  <span aria-hidden className="h-px w-3 shrink-0 bg-terracotta" />
                  {offering}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <ArrowLink href={practice.href} className="min-h-11 text-olive-deep">{practice.name}</ArrowLink>
            </div>
          </Reveal>
        </article>
      ))}
    </div>
  );
}

/** George and Ranjith, introduced side by side with identical weight. */
export function PartnerPair({
  people = partners,
  surface = "ivory",
}: {
  people?: Partner[];
  /** Background of the section this sits on, so the hairline between the two shows through. */
  surface?: "ivory" | "ivory-deep";
}) {
  const cell = surface === "ivory" ? "bg-ivory" : "bg-ivory-deep";
  return (
    <div className="grid gap-px border-y border-charcoal/25 bg-charcoal/25 md:grid-cols-2">
      {people.map((person, index) => {
        const practice = practices[person.practice];
        return (
          <div key={person.slug} className={cell}>
            <Reveal delay={index * 0.08} className="h-full">
              <div className={cx("flex h-full flex-col py-10 md:py-14", index === 0 ? "md:pr-10" : "md:pl-10")}>
                <p className="label text-terracotta-deep">{practice.name}</p>
                <h3 className="display-2 mt-4">{person.name}</h3>
                <p className="mt-3 text-ink-soft">{person.role}</p>
                <div className="mt-6 max-w-[52ch] space-y-4">
                  {person.intro.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {person.pendingNote ? (
                  <p className="mt-5 max-w-[52ch] text-[0.875rem] text-ink-soft">{person.pendingNote}</p>
                ) : null}
                <div className="mt-auto flex flex-wrap gap-x-8 gap-y-3 pt-8">
                  <ArrowLink href={practice.href}>{practice.name}</ArrowLink>
                  {practice.externalUrl && practice.externalLabel ? (
                    <ArrowLink href={practice.externalUrl} external>
                      {practice.externalLabel}
                    </ArrowLink>
                  ) : null}
                </div>
              </div>
            </Reveal>
          </div>
        );
      })}
    </div>
  );
}

/** Typographic list of people. No portraits until real ones are approved. */
export function PeopleList({ people, detailed = false }: { people: Practitioner[]; detailed?: boolean }) {
  return (
    <ul className="border-t border-line">
      {people.map((person, index) => {
        const tag = approvalLabels[person.approval];
        return (
          <li key={person.slug} className="border-b border-line">
            <Reveal delay={index * 0.05}>
              <div className="grid gap-4 py-9 md:grid-cols-12 md:gap-10 md:py-12">
                <div className="md:col-span-5">
                  <h3 className={detailed ? "display-2" : "display-3"}>{person.name}</h3>
                  <p className="mt-3 text-ink-soft">{person.role}</p>
                </div>
                <div className="md:col-span-6 md:col-start-7">
                  {tag ? (
                    <div className="mb-4">
                      <StatusTag tone={tag.tone}>{tag.text}</StatusTag>
                    </div>
                  ) : null}
                  <p className="prose-measure">{person.summary}</p>
                  {person.website_url ? (
                    <div className="mt-5">
                      <ArrowLink href={person.website_url} external>
                        {person.website_url.replace(/^https:\/\//, "").replace(/\/$/, "")}
                      </ArrowLink>
                    </div>
                  ) : null}
                </div>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

/* --------------------------------------------------------- Simple patterns */

/** Two-column list of short titled paragraphs, separated by top rules. */
export function DefinitionGrid({
  items,
  columns = 2,
}: {
  items: { title: string; body: ReactNode }[];
  columns?: 2 | 3;
}) {
  return (
    <div className={cx("grid gap-x-12 gap-y-10", columns === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2")}>
      {items.map((item, index) => (
        <Reveal key={item.title} delay={(index % columns) * 0.06}>
          <div className="border-t border-charcoal/25 pt-6">
            <h3 className="display-4">{item.title}</h3>
            <p className="mt-3 text-ink-soft">{item.body}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Notice used wherever something is proposed and not yet confirmed. */
export function ProposedNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border border-terracotta-deep/40 bg-ivory-deep px-6 py-5 sm:flex-row sm:items-baseline sm:gap-5">
      <StatusTag>Proposed</StatusTag>
      <p className="text-[0.9375rem] text-charcoal">{children}</p>
    </div>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="label text-sand">
      <ol className="flex flex-wrap gap-x-3">
        {items.map((item, index) => (
          <li key={item.label} className="flex gap-x-3">
            {item.href ? (
              <Link href={item.href} className="link">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
            {index < items.length - 1 ? <span aria-hidden>/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

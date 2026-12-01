import Link from "next/link";
import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getImage, type ImageSlot } from "@/content/images";

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ Button */

type ButtonVariant = "primary" | "light" | "outline" | "outline-light";

const buttonBase =
  "group inline-flex select-none items-center justify-center gap-3 whitespace-nowrap px-7 py-4 text-[0.8125rem] font-medium uppercase tracking-[0.14em] leading-none transition-colors duration-200 ease-(--ease-soft) active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-olive text-ivory hover:bg-olive-deep",
  light: "on-dark bg-ivory text-olive-deep hover:bg-sand",
  outline: "border border-charcoal/70 text-charcoal hover:bg-charcoal hover:text-ivory",
  "outline-light": "on-dark border border-ivory/70 text-ivory hover:bg-ivory hover:text-olive-deep",
};

export function ButtonLink({
  href,
  variant = "primary",
  arrow = true,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cx(buttonBase, buttonVariants[variant], className)}>
      {children}
      {arrow ? (
        <ArrowRight
          aria-hidden
          size={15}
          className="transition-transform duration-200 ease-(--ease-soft) group-hover:translate-x-1"
        />
      ) : null}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return (
    <button className={cx(buttonBase, buttonVariants[variant], className)} {...props}>
      {children}
    </button>
  );
}

/** Quiet inline call to action: serif text with a rule that extends on hover. */
export function ArrowLink({
  href,
  children,
  external = false,
  className,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const content = (
    <>
      <span className="border-b border-current/40 pb-1 transition-colors duration-200 group-hover:border-current">
        {children}
      </span>
      {external ? (
        <ArrowUpRight aria-hidden size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      ) : (
        <ArrowRight aria-hidden size={16} className="transition-transform duration-200 ease-(--ease-soft) group-hover:translate-x-1" />
      )}
    </>
  );
  const classes = cx("group inline-flex items-center gap-3 text-[0.9375rem] font-medium", className);
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}

/* ------------------------------------------------------------------- Photo */

/**
 * A photograph from the licensed image manifest. The wrapper controls the
 * crop: pass an aspect ratio or a height through className.
 */
export function Photo({
  slot,
  sizes,
  priority = false,
  className,
  imageClassName,
  focal,
}: {
  slot: ImageSlot;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  /** Overrides the image's default focal point for this crop (CSS object-position). */
  focal?: string;
}) {
  const image = getImage(slot);
  // Callers may set their own position or placeholder colour. Avoid emitting
  // two competing utilities, where stylesheet order would decide the winner.
  const positioned = /\b(absolute|fixed|sticky)\b/.test(className ?? "");
  const coloured = /\bbg-/.test(className ?? "");
  return (
    <div className={cx(!positioned && "relative", "overflow-hidden", !coloured && "bg-sand-soft", className)}>
      {image ? (
        <Image
          src={image.file}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cx("object-cover", imageClassName)}
          style={{ objectPosition: focal || image.focal || "center" }}
        />
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------- Status tag */

type Tone = "proposed" | "neutral" | "confirmed" | "light";

const tagTones: Record<Tone, string> = {
  proposed: "border-terracotta-deep/50 text-terracotta-deep",
  neutral: "border-charcoal/30 text-ink-soft",
  confirmed: "border-olive/50 text-olive",
  light: "border-sand/60 text-sand",
};

export function StatusTag({ tone = "proposed", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex items-center border px-2.5 py-1 text-[0.6875rem] font-medium uppercase tracking-[0.14em] leading-none",
        tagTones[tone],
      )}
    >
      {children}
    </span>
  );
}

/* --------------------------------------------------------- Section heading */

export function SectionHeading({
  label,
  title,
  lede,
  as: Heading = "h2",
  className,
  tone = "dark",
}: {
  label?: string;
  title: ReactNode;
  lede?: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <div className={cx("max-w-3xl", className)}>
      {label ? (
        <p className={cx("label mb-5", tone === "light" ? "text-sand" : "text-terracotta-deep")}>{label}</p>
      ) : null}
      <Heading className="display-2">{title}</Heading>
      {lede ? (
        <p className={cx("lede mt-6 max-w-[58ch]", tone === "light" ? "text-ivory/85" : "text-ink-soft")}>{lede}</p>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------- FAQ */

export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((item) => (
        <details key={item.q} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
            <span className="display-4">{item.q}</span>
            <span
              aria-hidden
              className="relative mt-1 block h-3.5 w-3.5 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-current after:transition-transform after:duration-200 group-open:after:rotate-90"
            />
          </summary>
          <div className="prose-measure pb-7 text-ink-soft">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

export { cx };

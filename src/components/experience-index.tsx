"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react";

export type ExperienceIndexItem = {
  slug: string;
  title: string;
  line: string;
  href: string;
  /** Rendered <Photo> for this entry, passed in from the server. */
  photo: ReactNode;
};

/**
 * Index of experiences. On large screens the list sits beside one photograph
 * that changes with the row under the pointer or keyboard focus, so the image
 * always describes the thing being considered. On small screens each entry
 * carries its own photograph in a horizontal scroller.
 */
export function ExperienceIndex({ items }: { items: ExperienceIndexItem[] }) {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* Large screens */}
      <div className="hidden items-start gap-16 lg:grid lg:grid-cols-12">
        <ul className="col-span-7 border-t border-charcoal/25">
          {items.map((item, index) => (
            <li key={item.slug} className="border-b border-charcoal/25">
              <Link
                href={item.href}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                className="group flex items-baseline justify-between gap-8 py-7"
              >
                <span
                  className={`display-2 transition-[color,transform] duration-500 ease-(--ease-soft) ${
                    active === index ? "translate-x-3 text-olive" : "text-charcoal/55"
                  }`}
                >
                  {item.title}
                </span>
                <span className="flex items-center gap-4 text-right text-[0.9375rem] text-ink-soft">
                  <span className="max-w-[22ch]">{item.line}</span>
                  <ArrowRight
                    aria-hidden
                    size={18}
                    className={`shrink-0 transition-[opacity,transform] duration-500 ease-(--ease-soft) ${
                      active === index ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
                    }`}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="sticky top-28 col-span-5 aspect-[4/5]" aria-hidden>
          {items.map((item, index) => (
            <div
              key={item.slug}
              className={`absolute inset-0 transition-opacity duration-700 ease-(--ease-soft) ${
                active === index ? "opacity-100" : "opacity-0"
              }`}
            >
              {item.photo}
            </div>
          ))}
        </div>
      </div>

      {/* Small screens */}
      <ul
        className="-mx-[clamp(1.25rem,4vw,3.5rem)] flex snap-x snap-mandatory scroll-px-[clamp(1.25rem,4vw,3.5rem)] gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4 lg:hidden"
        aria-label="Experiences"
      >
        {items.map((item) => (
          <li key={item.slug} className="w-[78%] shrink-0 snap-start sm:w-[46%]">
            <Link href={item.href} className="group block">
              <div className="relative aspect-[4/5]">{item.photo}</div>
              <h3 className="display-3 mt-5">{item.title}</h3>
              <p className="mt-2 text-[0.9375rem] text-ink-soft">{item.line}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

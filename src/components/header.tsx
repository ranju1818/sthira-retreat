"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { List, X } from "@phosphor-icons/react";
import { plainHeaderRoutes, primaryNav } from "@/content/site";

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const overImage = !plainHeaderRoutes.includes(pathname);
  const solid = scrolled || !overImage;

  // Solid header once the top of the page has scrolled away.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Mobile menu: lock scroll, close on Escape, keep focus inside the panel.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const toggle = toggleRef.current;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = [
        ...(toggleRef.current ? [toggleRef.current] : []),
        ...panelRef.current.querySelectorAll<HTMLElement>("a[href], button"),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      toggle?.focus();
    };
  }, [open]);

  const light = !solid && !open;

  return (
    <>
      <div ref={sentinelRef} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16" />
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,border-color] duration-500 ease-(--ease-soft) ${
          open
            ? "border-b border-transparent bg-olive-deep text-ivory"
            : solid
              ? "border-b border-line bg-ivory/95 text-charcoal backdrop-blur-sm"
              : "on-dark border-b border-transparent text-ivory"
        }`}
      >
        {light ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-linear-to-b from-olive-deep/55 to-transparent"
          />
        ) : null}
        <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
          <Link
            href="/"
            className="font-serif text-[1.55rem] font-medium uppercase leading-none tracking-[0.32em]"
            aria-label="STHIRA home"
            onClick={() => setOpen(false)}
          >
            Sthira
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-8 xl:gap-10">
              {primaryNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative py-2 text-[0.9375rem] transition-opacity duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-500 after:ease-(--ease-soft) hover:after:scale-x-100 ${
                        active ? "after:scale-x-100" : "after:scale-x-0"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className={`hidden px-5 py-3 text-[0.75rem] font-medium uppercase leading-none tracking-[0.14em] transition-colors duration-300 sm:inline-flex ${
                light
                  ? "border border-ivory/70 hover:bg-ivory hover:text-olive-deep"
                  : open
                    ? "border border-ivory/70 hover:bg-ivory hover:text-olive-deep"
                    : "bg-olive text-ivory hover:bg-olive-deep"
              }`}
              onClick={() => setOpen(false)}
            >
              Enquire
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={24} aria-hidden /> : <List size={24} aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="on-dark fixed inset-0 z-30 overflow-y-auto bg-olive-deep pt-[4.5rem] text-ivory lg:hidden"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav aria-label="Mobile" className="shell flex min-h-full flex-col justify-between gap-12 pb-10 pt-8">
              <ul>
                {primaryNav.map((item, index) => (
                  <motion.li
                    key={item.href}
                    className="border-b border-line-dark"
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.05 + index * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className="flex items-baseline justify-between py-4 font-serif text-[2rem] leading-tight"
                      onClick={() => setOpen(false)}
                    >
                      {item.label === "Private" ? "Private experiences" : item.label === "People" ? "Our people" : item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="flex flex-col gap-4">
                <Link
                  href="/contact?type=retreat"
                  className="inline-flex items-center justify-center bg-ivory px-7 py-4 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] text-olive-deep"
                  onClick={() => setOpen(false)}
                >
                  Register interest
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center border border-ivory/70 px-7 py-4 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] sm:hidden"
                  onClick={() => setOpen(false)}
                >
                  Enquire
                </Link>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

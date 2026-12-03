"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, Pause, Play } from "@phosphor-icons/react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------ Ambient video */

/**
 * Silent looping footage used as atmosphere. It only plays while on screen,
 * and visitors who prefer reduced motion get the still poster instead.
 */
export function AmbientVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.1 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (inView && !reduce) video.play().catch(() => {});
    else video.pause();
  }, [inView, reduce]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}

/* ---------------------------------------------------------------- Home hero */

export type HeroFilm = {
  /** Landscape cut. */
  src: string;
  /** Optional upright cut for phones held in portrait. */
  portrait?: string;
};

/**
 * Opening frame for every page with a photograph. The headline rises word by
 * word, and the photograph drifts back as you scroll, as if stepping in.
 */
export function CinematicHero({
  photo,
  title,
  accent = [],
  label,
  lede,
  tall = false,
  film,
  children,
}: {
  photo: ReactNode;
  /** A silent loop laid over the photograph once it can play. */
  film?: HeroFilm;
  title: string;
  /** Words of the title set in italic. */
  accent?: string[];
  label?: string;
  lede?: string;
  /** Full-screen on the homepage, slightly shorter elsewhere. */
  tall?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const words = title.split(" ");
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.05 });
  const [filmReady, setFilmReady] = useState(false);
  const [filmPaused, setFilmPaused] = useState(false);
  // The video is added after hydration, so the still paints first and a visitor
  // who prefers reduced motion never receives it at all.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const showFilm = Boolean(film) && mounted && !reduce;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView && !filmPaused) video.play().catch(() => {});
    else video.pause();
  }, [inView, filmPaused, showFilm]);

  return (
    <section
      ref={ref}
      className={`on-dark relative isolate flex items-end overflow-hidden bg-olive-deep text-ivory ${
        tall ? "min-h-[100dvh]" : "min-h-[86dvh]"
      }`}
    >
      <motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.08, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.6, ease: EASE }}
        >
          {photo}
          {film && showFilm ? (
            <video
              ref={videoRef}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                filmReady ? "opacity-100" : "opacity-0"
              }`}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              aria-hidden
              tabIndex={-1}
              onPlaying={() => setFilmReady(true)}
            >
              {film.portrait ? <source src={film.portrait} type="video/mp4" media="(orientation: portrait)" /> : null}
              <source src={film.src} type="video/mp4" />
            </video>
          ) : null}
        </motion.div>
      </motion.div>
      {film ? (
        // The film carries the frame, so shade only where the words sit: the foot and the left.
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-olive-deep/90 via-olive-deep/35 via-45% to-olive-deep/15"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-linear-to-r from-olive-deep/60 via-olive-deep/20 via-55% to-transparent"
          />
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-olive-deep/95 via-olive-deep/60 via-45% to-olive-deep/25"
        />
      )}
      <motion.div className="shell relative pb-16 pt-40 md:pb-24" style={reduce ? undefined : { opacity: fade, y: lift }}>
        {label ? (
          <motion.p
            className="label mb-6 text-sand"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            {label}
          </motion.p>
        ) : null}
        <h1 className={tall ? "display-hero max-w-[15ch]" : "display-hero-inner max-w-[18ch]"} aria-label={title}>
          {words.map((word, index) => (
            <span key={`${word}-${index}`} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <motion.span
                className={`inline-block ${accent.includes(word) ? "font-normal italic" : ""}`}
                initial={reduce ? false : { y: "105%", opacity: 0, filter: "blur(10px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 1.1, delay: 0.25 + index * 0.09, ease: EASE }}
              >
                {word}
                {index < words.length - 1 ? "\u00a0" : ""}
              </motion.span>
            </span>
          ))}
        </h1>
        {lede || children ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.95, ease: EASE }}
          >
            {lede ? <p className="lede mt-8 max-w-[48ch] text-ivory/90">{lede}</p> : null}
            {children ? <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap">{children}</div> : null}
          </motion.div>
        ) : null}
      </motion.div>
      {film && showFilm ? (
        <button
          type="button"
          onClick={() => setFilmPaused((value) => !value)}
          aria-pressed={filmPaused}
          aria-label={filmPaused ? "Play background film" : "Pause background film"}
          className="absolute bottom-5 right-5 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory/50 bg-olive-deep/40 text-ivory backdrop-blur-sm transition-colors duration-200 hover:bg-olive-deep/70 md:bottom-8 md:right-8"
        >
          {filmPaused ? <Play aria-hidden size={15} weight="fill" /> : <Pause aria-hidden size={15} weight="fill" />}
        </button>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------- Breath pacer */

const INHALE_MS = 4000;
const EXHALE_MS = 6000;

/**
 * A guided breath: four counts in, six out. The ring is the instruction.
 * It starts only when asked, and pauses when it leaves the screen.
 */
export function BreathPacer({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [breaths, setBreaths] = useState(0);
  const active = running && inView;

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(
      () => {
        if (phase === "out") setBreaths((count) => count + 1);
        setPhase(phase === "in" ? "out" : "in");
      },
      phase === "in" ? INHALE_MS : EXHALE_MS,
    );
    return () => clearTimeout(timer);
  }, [active, phase]);

  const ink = tone === "dark" ? "text-olive-deep" : "text-ivory";
  const ring = tone === "dark" ? "border-olive/50" : "border-ivory/60";
  const fill = tone === "dark" ? "bg-olive/10" : "bg-ivory/10";
  const expanded = active ? phase === "in" : false;
  const label = !running ? (breaths > 0 ? "Paused" : "In four, out six") : phase === "in" ? "Breathe in" : "Breathe out";

  return (
    <div ref={ref} className={`flex flex-col items-center ${ink}`}>
      <div className="relative flex h-[min(60vw,17rem)] w-[min(60vw,17rem)] items-center justify-center">
        <div aria-hidden className={`absolute inset-0 rounded-full border ${ring} opacity-40`} />
        <motion.div
          aria-hidden
          className={`absolute inset-0 rounded-full border ${ring} ${fill} backdrop-blur-[2px]`}
          initial={false}
          animate={{ scale: reduce ? 0.8 : expanded ? 1 : 0.6 }}
          transition={{ duration: reduce ? 0 : (expanded ? INHALE_MS : EXHALE_MS) / 1000, ease: [0.45, 0, 0.55, 1] }}
        />
        <p aria-live="polite" className="relative max-w-[9ch] text-center font-serif text-[1.45rem] leading-tight">
          {label}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          if (!running) setPhase("in");
          setRunning((value) => !value);
        }}
        aria-pressed={running}
        className={`mt-9 inline-flex select-none items-center gap-3 border px-7 py-4 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] transition-colors duration-200 active:translate-y-px ${
          tone === "dark"
            ? "border-olive-deep bg-olive-deep text-ivory hover:bg-olive"
            : "border-ivory bg-ivory text-olive-deep hover:bg-sand"
        }`}
      >
        {running ? <Pause aria-hidden size={15} weight="fill" /> : <Play aria-hidden size={15} weight="fill" />}
        {running ? "Pause" : breaths > 0 ? "Continue" : "Begin the breath"}
      </button>
      <p className="mt-5 min-h-6 text-[0.9375rem] opacity-80">
        {breaths >= 3
          ? "That is three slow breaths. Stay as long as you like."
          : breaths > 0
            ? `${breaths} ${breaths === 1 ? "breath" : "breaths"}`
            : " "}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------- Singing bowl */

/** Partials and decay of a struck metal bowl, built in the browser. No recording is used. */
function strikeBowl(context: AudioContext) {
  const now = context.currentTime;
  const master = context.createGain();
  master.gain.value = 0.22;
  master.connect(context.destination);
  const partials: [number, number, number][] = [
    [196, 1, 11],
    [196.9, 0.7, 11],
    [531, 0.42, 7.5],
    [532.6, 0.3, 7.5],
    [1010, 0.16, 4.5],
    [1626, 0.06, 2.6],
  ];
  for (const [frequency, level, decay] of partials) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    oscillator.stop(now + decay + 0.1);
  }
}

export function SingingBowl({ size = "compact" }: { size?: "compact" | "large" }) {
  const large = size === "large";
  const contextRef = useRef<AudioContext | null>(null);
  const reduce = useReducedMotion();
  const [strikes, setStrikes] = useState<number[]>([]);

  useEffect(() => () => void contextRef.current?.close(), []);

  function strike() {
    try {
      const context = contextRef.current ?? new AudioContext();
      contextRef.current = context;
      void context.resume();
      strikeBowl(context);
    } catch {
      // Audio is unavailable. The visual response still plays.
    }
    const id = Date.now();
    setStrikes((current) => [...current.slice(-3), id]);
    setTimeout(() => setStrikes((current) => current.filter((value) => value !== id)), 5200);
  }

  return (
    <div className={`flex flex-col gap-5 ${large ? "items-center text-center" : "items-start"}`}>
      <button
        type="button"
        onClick={strike}
        className={`group relative flex select-none items-center justify-center rounded-full border border-ivory/60 bg-ivory/10 text-center font-medium uppercase leading-snug tracking-[0.14em] text-ivory backdrop-blur-sm transition-colors duration-200 hover:bg-ivory/20 active:scale-[0.97] ${
          large ? "h-[min(60vw,17rem)] w-[min(60vw,17rem)] text-[0.8125rem]" : "h-36 w-36 text-[0.75rem] sm:h-40 sm:w-40"
        }`}
      >
        {!reduce
          ? strikes.map((id) => (
              <motion.span
                key={id}
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full border border-ivory/70"
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: large ? 1.9 : 2.7, opacity: 0 }}
                transition={{ duration: 5, ease: "easeOut" }}
              />
            ))
          : null}
        <span className="relative">
          Strike
          <br />
          the bowl
        </span>
      </button>
      <p className="max-w-[34ch] text-[0.8125rem] text-ivory/75">
        Sound on. This is a synthesised tone, not a recording of George. Sessions use real instruments, played live.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------- Word reveal */

function RevealWord({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: string }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="reveal">
      {children}{" "}
    </motion.span>
  );
}

/** A statement that fills in word by word at reading pace as it is scrolled. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <RevealWord key={`${word}-${index}`} progress={scrollYProgress} range={[index / words.length, (index + 1) / words.length]}>
          {word}
        </RevealWord>
      ))}
    </p>
  );
}

/* ------------------------------------------------------- Stacked experiences */

export type StackItem = {
  slug: string;
  title: string;
  body: string;
  href: string;
  linkLabel: string;
  photo: ReactNode;
  extra?: ReactNode;
};

/** Full-screen panels. Each new practice slides over the last as you scroll. */
export function ExperienceStack({ items }: { items: StackItem[] }) {
  return (
    <div className="relative">
      {items.map((item) => (
        <article
          key={item.slug}
          className="on-dark sticky top-0 flex min-h-[100dvh] items-end overflow-hidden bg-olive-deep text-ivory shadow-[0_-24px_60px_-20px_rgba(18,28,22,0.55)]"
        >
          <div className="absolute inset-0">{item.photo}</div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-olive-deep/95 via-olive-deep/55 via-50% to-olive-deep/25"
          />
          <div className="shell relative grid w-full items-end gap-10 pb-14 pt-32 md:grid-cols-12 md:pb-20">
            <div className="md:col-span-7">
              <h3 className="display-1">{item.title}</h3>
              <p className="lede mt-6 max-w-[44ch] text-ivory/90">{item.body}</p>
              <Link
                href={item.href}
                className="group mt-8 inline-flex items-center gap-3 text-[0.9375rem] font-medium"
              >
                <span className="border-b border-current/50 pb-1 transition-colors duration-200 group-hover:border-current">
                  {item.linkLabel}
                </span>
                <ArrowRight aria-hidden size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
            {item.extra ? <div className="md:col-span-4 md:col-start-9 md:justify-self-end">{item.extra}</div> : null}
          </div>
        </article>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- Three-day stage */

export type JourneyDay = {
  day: string;
  title: string;
  intention: string;
  moments: string[];
  photo: ReactNode;
};

/**
 * The retreat as one pinned scene. Scrolling moves through the three days:
 * the photograph, the light and the programme change together.
 */
export function DayJourney({ days }: { days: JourneyDay[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(days.length - 1, Math.floor(value * days.length));
    setActive((current) => (current === next ? current : next));
  });
  const day = days[active];

  return (
    <div ref={ref} style={{ height: `${days.length * 100 + 40}vh` }} className="relative">
      <div className="on-dark sticky top-0 flex h-[100dvh] items-end overflow-hidden bg-olive-deep text-ivory">
        {days.map((item, index) => (
          <div
            key={item.day}
            aria-hidden={index !== active}
            className={`absolute inset-0 transition-opacity ease-(--ease-soft) ${reduce ? "duration-0" : "duration-1000"} ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          >
            {item.photo}
          </div>
        ))}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-olive-deep/95 via-olive-deep/60 via-55% to-olive-deep/30"
        />
        <div className="shell relative w-full pb-12 pt-28 md:pb-16">
          <ol className="mb-8 flex gap-6 md:mb-12" aria-label="Days of the retreat">
            {days.map((item, index) => (
              <li
                key={item.day}
                aria-current={index === active ? "step" : undefined}
                className={`label border-t pt-3 transition-colors duration-300 ${
                  index === active ? "border-ivory text-ivory" : "border-ivory/25 text-ivory/50"
                }`}
              >
                <span className="block w-20 sm:w-28">{item.day}</span>
              </li>
            ))}
          </ol>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={day.day}
              initial={reduce ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -18 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="grid items-end gap-8 md:grid-cols-12"
            >
              <div className="md:col-span-7">
                <h3 className="display-1">{day.title}</h3>
                <p className="lede mt-5 max-w-[46ch] text-ivory/90">{day.intention}</p>
              </div>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[0.9375rem] text-ivory/90 md:col-span-4 md:col-start-9 md:grid-cols-1">
                {day.moments.map((moment) => (
                  <li key={moment} className="flex gap-3">
                    <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-sand" />
                    {moment}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

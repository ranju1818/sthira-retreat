import type { ImageSlot } from "./images";

/**
 * Editorial detail for each experience. Titles and summaries can be overridden
 * from /admin/experiences; everything else lives here.
 */
export type ExperienceDetail = {
  slug: string;
  title: string;
  summary: string;
  href: string;
  image: ImageSlot;
  /** One line used in the homepage index. */
  line: string;
};

export const experienceDetails: ExperienceDetail[] = [
  {
    slug: "yoga",
    title: "Yoga",
    summary: "Steady, breath-led practice taught in classes, private sessions and small groups.",
    href: "/yoga",
    image: "exp-yoga",
    line: "Breath-led practice, taught to the person in the room.",
  },
  {
    slug: "sound",
    title: "Sound journeys",
    summary: "Time to lie back and listen while resonant instruments are played live.",
    href: "/experiences/sound",
    image: "exp-sound",
    line: "Lie back, close your eyes and listen.",
  },
  {
    slug: "meditation",
    title: "Meditation",
    summary: "Simple guided practices for settling attention and resting in stillness.",
    href: "/experiences/meditation",
    image: "exp-meditation",
    line: "Guided sitting, kept simple.",
  },
  {
    slug: "breathwork",
    title: "Breathwork",
    summary: "Pranayama, the breathing practices of yoga, introduced gradually and gently.",
    href: "/experiences/meditation#breath",
    image: "exp-breath",
    line: "Pranayama, introduced one step at a time.",
  },
];

/** Retreats sit beside the experiences in the homepage index. */
export const retreatsIndexEntry: ExperienceDetail = {
  slug: "retreats",
  title: "Retreats",
  summary: "Three days in Malta, and private retreats shaped around your group.",
  href: "/retreats",
  image: "hero-alt-2",
  line: "A few days away, in good company.",
};

export const yogaOfferings: { title: string; body: string }[] = [
  {
    title: "Classes and personal teaching",
    body: "Group classes built around steady movement and an easy breath. A regular timetable has not been published yet. Ask and we’ll tell you what is running.",
  },
  {
    title: "Private yoga",
    body: "One-to-one sessions planned around your body, your experience and what you want from practice. Useful if you are starting out, returning after a break, or want to refine what you already do.",
  },
  {
    title: "Small group sessions",
    body: "Practice for friends, families or colleagues, at a pace that suits everyone in the room. A good way to share yoga with people you already know.",
  },
  {
    title: "Yoga and sound",
    body: "A yoga practice that closes with live sound, planned in collaboration with a sound practitioner. Collaborations are proposed and arranged case by case.",
  },
  {
    title: "Meditation and breathwork",
    body: "Sitting practice and pranayama, on their own or woven into a yoga session.",
  },
];

export const soundWhatToExpect: { title: string; body: string }[] = [
  {
    title: "You lie down",
    body: "Most people rest on a mat with a blanket and something under the head. You can also sit. There is nothing to do or achieve.",
  },
  {
    title: "The instruments are played live",
    body: "The practitioner chooses the instruments and how the session unfolds. Tones are layered slowly and left to fade.",
  },
  {
    title: "You listen",
    body: "Attention drifts, returns and drifts again. Some people stay alert throughout, others rest deeply. Both are fine.",
  },
  {
    title: "You come back slowly",
    body: "Sessions end in silence, with time to sit up, drink some water and take your time before leaving.",
  },
];

export const meditationPractices: { title: string; body: string }[] = [
  {
    title: "Guided sitting",
    body: "Short, clearly guided periods of sitting with simple anchors for attention: breath, body, sound.",
  },
  {
    title: "Grounding practices",
    body: "Body-based practices for arriving, often used at the start of a retreat or a session.",
  },
  {
    title: "Rest and reflection",
    body: "Lying-down practices and quiet time, for when stillness comes more easily without effort.",
  },
];

export const breathPractices: { title: string; body: string }[] = [
  {
    title: "Awareness first",
    body: "Before any technique, we spend time simply noticing how you breathe.",
  },
  {
    title: "Gradual technique",
    body: "Traditional pranayama is introduced step by step, without strain or force.",
  },
  {
    title: "Always optional",
    body: "Some breathing practices don’t suit everyone. Alternatives are offered each time, and you can return to ordinary breathing whenever you wish.",
  },
];

/** Short lines for the full-screen practice panels. */
export const stackCopy: Record<string, { body: string; linkLabel: string }> = {
  yoga: {
    body: "Slow, breath-led movement. Strength where it steadies you, softness where it frees you.",
    linkLabel: "STHIRA Yoga",
  },
  sound: {
    body: "You lie down, close your eyes and listen while resonant instruments are played live.",
    linkLabel: "Sound experiences",
  },
  meditation: {
    body: "Guided sitting, kept simple. Something to rest attention on, and a way back when it wanders.",
    linkLabel: "Meditation",
  },
  breathwork: {
    body: "Pranayama, the breathing practices of yoga, introduced one careful step at a time.",
    linkLabel: "Breathwork",
  },
};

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
    href: "/sound",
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
    body: "Group classes built around steady movement and an easy breath. A regular timetable has not been published yet. Ask and Ranjith will tell you what is running.",
  },
  {
    title: "Private yoga",
    body: "One-to-one sessions planned around your body, your experience and what you want from practice. Useful if you are starting out, returning after a break, or want to refine what you already do.",
  },
  {
    title: "Group yoga",
    body: "Practice for friends, families or colleagues, at a pace that suits everyone in the room. A good way to share yoga with people you already know.",
  },
  {
    title: "Mindful movement",
    body: "Slower, simpler movement for days when a full practice is too much, or as a way into stillness.",
  },
  {
    title: "Yoga programmes",
    body: "A series of sessions planned towards something: starting out, building a home practice, or preparing for a retreat.",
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
    body: "George chooses the instruments and how the session unfolds. Tones are layered slowly and left to fade.",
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
    linkLabel: "Sthira Yoga",
  },
  sound: {
    body: "You lie down, close your eyes and listen while resonant instruments are played live.",
    linkLabel: "Anāhata Sound",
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

/* ------------------------------------------------------------ Anāhata Sound */

/**
 * Ways to experience Anāhata Sound. None of them involves or requires yoga.
 * No prices, durations or schedules are stated here: George sets those.
 */
export const soundOfferings: { title: string; body: string; note?: string }[] = [
  {
    title: "Sound journeys",
    body: "A full session of live sound with nothing before or after it. You arrive, lie down and listen.",
  },
  {
    title: "Private sound sessions",
    body: "For one person or a few people who know each other. George’s established private journeys run through Anāhata with George and are booked there directly.",
    note: "Booked at anahatawithgeorge.com",
  },
  {
    title: "Group sound experiences",
    body: "Sound for a larger room: a gathering, a team that needs a pause, an occasion of your own.",
  },
  {
    title: "Sound baths",
    body: "A simpler, open format where a group rests together in sustained sound.",
  },
  {
    title: "Bespoke sound experiences",
    body: "Something designed with George for a particular place, group or moment. It starts with a conversation.",
  },
];

export const soundWithin: { title: string; body: string; href: string; link: string }[] = [
  {
    title: "Within retreats",
    body: "On the proposed Malta retreat, sound has its own place in the programme: an opening evening journey, a standalone journey on the second day, and a closing session.",
    href: "/retreats/malta",
    link: "The Malta retreat",
  },
  {
    title: "With yoga",
    body: "For those who want both, George and Ranjith plan combined sessions in which movement comes first and sound completes it.",
    href: "/experiences",
    link: "Yoga and sound together",
  },
];

export const soundFaqs: { q: string; a: string }[] = [
  {
    q: "Do I need to do yoga to come to a sound session?",
    a: "No. Anāhata Sound stands on its own. Standalone sound journeys involve no yoga, before or after. Combined yoga and sound sessions exist for people who want both.",
  },
  {
    q: "How do I book a private sound journey with George?",
    a: "Through George’s own website, anahatawithgeorge.com, where private sessions and their availability are published. This website does not take bookings or payments and does not hold his calendar.",
  },
  {
    q: "What does it cost?",
    a: "No prices are published on this website. George’s private journeys are arranged and priced through that website. Group, retreat and bespoke sound experiences are quoted after a conversation.",
  },
  {
    q: "Can sound be arranged for a group, an event or a retreat of our own?",
    a: "Yes, by enquiry. Tell us the size of the group, roughly when and where, and George will reply.",
  },
  {
    q: "What happens in a session?",
    a: "You rest, usually lying down, while instruments are played live around you. George decides the instruments and the shape of each session. People experience sound differently and no particular outcome is promised.",
  },
  {
    q: "Is it suitable for everyone?",
    a: "Sound sessions can include strong resonance and sustained tones. They are an experiential practice, not medical or psychological care. If you are pregnant, sensitive to sound or managing a health condition, speak to your doctor first and mention it in conversation, not in the enquiry form.",
  },
];

/* --------------------------------------------------------- Yoga and sound */

export const combinedFormats: { title: string; body: string }[] = [
  {
    title: "Yoga into sound",
    body: "A steady yoga practice that settles into live sound for the final rest.",
  },
  {
    title: "A half day of both",
    body: "Movement and breath, a pause, then a full sound journey. Planned for private groups.",
  },
  {
    title: "On retreat",
    body: "Across three days in Malta the two practices alternate, and each also has sessions to itself.",
  },
];

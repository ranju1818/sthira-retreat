import type { ImageSlot } from "./images";

/**
 * The flagship Malta retreat. Every element is PROPOSED. Nothing on this page
 * may read as a confirmed date, price, venue, facilitator or booking.
 */

export type ProgrammeDay = {
  day: string;
  title: string;
  intention: string;
  image: ImageSlot;
  moments: { label: string; detail: string; lead: SessionLead }[];
};

/** Which practice holds a session. "Open" is unled time. */
export type SessionLead = "Sthira Yoga" | "Anāhata Sound" | "Together" | "Open";

export const programme: ProgrammeDay[] = [
  {
    day: "Day 1",
    title: "Arrive and ground",
    intention:
      "The first day is for landing. Nothing demanding, only enough practice to let travel fall away and the body settle.",
    image: "day-1",
    moments: [
      { label: "Arrival and welcome", detail: "Time to arrive, meet the group and get your bearings.", lead: "Together" },
      { label: "Gentle yoga", detail: "A slow, steady practice to ease the body after travel.", lead: "Sthira Yoga" },
      { label: "Grounding meditation", detail: "A short guided sitting to settle attention.", lead: "Sthira Yoga" },
      { label: "Introduction to the retreat", detail: "How the three days are shaped and how to make them your own.", lead: "Together" },
      { label: "Evening sound journey", detail: "A full session of live sound to close the day. No movement, only listening.", lead: "Anāhata Sound" },
    ],
  },
  {
    day: "Day 2",
    title: "Breathe and reconnect",
    intention:
      "The fullest day. Movement in the morning, breath and stillness through the middle, and an afternoon given over to sound on its own.",
    image: "day-2",
    moments: [
      { label: "Morning yoga", detail: "A longer, more complete practice while the day is cool.", lead: "Sthira Yoga" },
      { label: "Pranayama", detail: "Breathing practices introduced gradually, with options for everyone.", lead: "Sthira Yoga" },
      { label: "Meditation", detail: "Guided practice that builds on the first evening.", lead: "Sthira Yoga" },
      { label: "Standalone sound journey", detail: "An afternoon session of sound entirely on its own, with no yoga before it. Come to this one even if you sit the movement out.", lead: "Anāhata Sound" },
      { label: "Optional complementary sessions", detail: "Additional sessions may be offered by other practitioners, subject to their agreement and availability.", lead: "Open" },
      { label: "Reflection and rest", detail: "Unscheduled time. Walk, write, swim, sleep.", lead: "Open" },
    ],
  },
  {
    day: "Day 3",
    title: "Integrate and renew",
    intention:
      "The last day gathers what the first two opened, and looks at what you might take home with you.",
    image: "day-3",
    moments: [
      { label: "Mindful movement", detail: "An unhurried morning practice.", lead: "Sthira Yoga" },
      { label: "Breathwork", detail: "A closing breath practice you can continue on your own.", lead: "Sthira Yoga" },
      { label: "Reflection", detail: "Time alone and together to take stock.", lead: "Together" },
      { label: "Closing sound journey", detail: "A final session of sound and rest, led by George.", lead: "Anāhata Sound" },
      { label: "Integration and departure", detail: "A simple close, then onward at your own pace.", lead: "Together" },
    ],
  },
];

export const whoItIsFor: string[] = [
  "You want a few unhurried days of practice, not a packed schedule.",
  "You are travelling to Malta and would like yoga, breath and sound to be part of your stay.",
  "You are drawn mainly to sound, or mainly to yoga. You can lean towards either.",
  "You are new to yoga, or returning to it, and want teaching that adapts to you.",
  "You practise regularly and want time to go deeper in a small group.",
  "You are coming alone, as a couple or with a friend. All are welcome.",
];

export const mayBeIncluded: string[] = [
  "Guided yoga each day",
  "Meditation and pranayama sessions",
  "Three sound journeys, one of them standalone",
  "Open time for rest and reflection",
  "A preparation note before you travel",
];

export const underConsideration: string[] = [
  "Accommodation, residential or non-residential",
  "Meals and refreshments",
  "Optional complementary sessions, such as massage",
  "Local transfers",
];

export const notYetConfirmed: { item: string; note: string }[] = [
  { item: "Dates", note: "No dates have been set. People who register interest will hear first." },
  { item: "Venue", note: "Several settings in Malta are being considered. None is confirmed." },
  { item: "Price", note: "Pricing depends on the venue and on what is included." },
  { item: "Accommodation and meals", note: "Whether the retreat is residential has not been decided." },
  { item: "Additional facilitators", note: "Yoga is led by Ranjith and sound by George. Anyone else is proposed and subject to their agreement." },
  { item: "How the retreat is run", note: "The shared identity and the arrangements between the two practices are a proposal still under discussion." },
  { item: "Group size", note: "The intention is a small group. The number is not final." },
  { item: "Booking terms", note: "Terms will be published and legally reviewed before any place is sold." },
];

export const suitability: { title: string; body: string }[] = [
  {
    title: "Level",
    body: "Sessions are planned as gentle to moderate, with options offered throughout. You don’t need previous yoga experience.",
  },
  {
    title: "Access",
    body: "Until a venue is confirmed we can’t describe step-free access, sleeping arrangements or distances on site. Tell us what you need when you enquire and we’ll answer plainly once we know.",
  },
  {
    title: "Health",
    body: "Yoga, breathwork and sound are not medical treatment and are not a substitute for professional care. If you are pregnant, recovering from injury or surgery, or managing a health condition, please speak to your doctor before joining.",
  },
  {
    title: "Sound and breath",
    body: "Sound sessions can include strong resonance and sustained tones, and some breathing practices are not suitable for everyone. Alternatives will always be offered, and you are free to sit any session out.",
  },
  {
    title: "Privacy",
    body: "Please don’t include medical details in the enquiry form. If something is relevant, we’ll arrange a private conversation.",
  },
];

export const retreatFaqs: { q: string; a: string }[] = [
  {
    q: "When is the retreat?",
    a: "Dates have not been confirmed. Register your interest and we’ll write to you first when they are.",
  },
  {
    q: "How much will it cost?",
    a: "The price hasn’t been set. It depends on the venue and on what is included. No payment is taken through this website.",
  },
  {
    q: "Does registering interest commit me to anything?",
    a: "No. There is no payment and no obligation. We use your details only to contact you about the retreat.",
  },
  {
    q: "Is accommodation included?",
    a: "That is still being decided. Both residential and non-residential formats are being considered.",
  },
  {
    q: "Do I need to be experienced in yoga?",
    a: "No. The programme is planned so that beginners and experienced practitioners can practise side by side.",
  },
  {
    q: "Who will lead the sessions?",
    a: "The retreat is being developed by two practices together. Ranjith of Sthira Yoga leads yoga, meditation and pranayama. George Attard of Anāhata Sound leads the sound journeys. Any additional facilitators are proposed until they have agreed.",
  },
  {
    q: "Can I come mainly for the sound?",
    a: "Yes. The proposed programme includes a standalone sound journey that needs no yoga, and every movement session is optional.",
  },
  {
    q: "Can I come on my own?",
    a: "Yes. The retreat is planned for a small group, and many people come alone.",
  },
  {
    q: "Can you arrange a private retreat for our group?",
    a: "Yes, subject to dates and practitioner availability. See private experiences, or tell us what you have in mind.",
  },
];

import { z } from "zod";

/**
 * Shared enquiry definitions. Safe to import from client components:
 * no secrets, no server-only code.
 */

/**
 * Enquiry categories, in the order they are offered. The first three existing
 * database values keep their original keys so that no stored enquiry changes:
 *   private_yoga -> Sthira Yoga, retreat -> Malta Retreats,
 *   private_experience -> Private Experiences, partnership -> Partnerships.
 */
export const ENQUIRY_TYPES = [
  "private_yoga",
  "sound",
  "yoga_sound",
  "retreat",
  "international_retreat",
  "private_experience",
  "partnership",
  "general",
] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const ENQUIRY_TYPE_LABELS: Record<EnquiryType, string> = {
  private_yoga: "Sthira Yoga",
  sound: "Anāhata Sound",
  yoga_sound: "Yoga & Sound",
  retreat: "Malta Retreats",
  international_retreat: "International Retreats",
  private_experience: "Private Experiences",
  partnership: "Partnerships",
  general: "General enquiry",
};

/**
 * Who an enquiry is for. Notification recipients for each route are set in the
 * environment (see .env.example), never in code, so no address is assumed.
 */
export const ENQUIRY_ROUTES = ["yoga", "sound", "shared"] as const;
export type EnquiryRoute = (typeof ENQUIRY_ROUTES)[number];

export const ENQUIRY_ROUTE_LABELS: Record<EnquiryRoute, string> = {
  yoga: "Sthira Yoga",
  sound: "Anāhata Sound",
  shared: "Shared",
};

export const ENQUIRY_TYPE_ROUTE: Record<EnquiryType, EnquiryRoute> = {
  private_yoga: "yoga",
  sound: "sound",
  yoga_sound: "shared",
  retreat: "shared",
  international_retreat: "shared",
  private_experience: "shared",
  partnership: "shared",
  general: "shared",
};

export function isEnquiryRoute(value: unknown): value is EnquiryRoute {
  return typeof value === "string" && (ENQUIRY_ROUTES as readonly string[]).includes(value);
}

export function typesForRoute(route: EnquiryRoute): EnquiryType[] {
  return ENQUIRY_TYPES.filter((type) => ENQUIRY_TYPE_ROUTE[type] === route);
}

export const ENQUIRY_STATUSES = ["new", "contacted", "qualified", "converted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  closed: "Closed",
};

/** Types where group size and timing are worth asking about. */
export const TYPES_WITH_PLANNING: EnquiryType[] = [
  "private_yoga",
  "sound",
  "yoga_sound",
  "retreat",
  "international_retreat",
  "private_experience",
];

/** Types where the visitor is registering interest in something not yet scheduled. */
export const INTEREST_TYPES: EnquiryType[] = ["retreat", "international_retreat"];

export function isEnquiryType(value: unknown): value is EnquiryType {
  return typeof value === "string" && (ENQUIRY_TYPES as readonly string[]).includes(value);
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters.`)
    .transform((v) => (v === "" ? null : v))
    .nullable();

export const enquirySchema = z.object({
  type: z.enum(ENQUIRY_TYPES, { message: "Choose what your enquiry is about." }),
  name: z
    .string()
    .trim()
    .min(1, "Please tell us your name.")
    .max(120, "Please keep your name under 120 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(254, "That email address is too long.")
    .pipe(z.email("Please enter a valid email address.")),
  phone: optionalText(40),
  country: optionalText(80),
  timing: optionalText(200),
  participants: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(
      z
        .number({ message: "Please enter a number." })
        .int("Please enter a whole number.")
        .min(1, "At least one person.")
        .max(500, "Please contact us directly for groups this large.")
        .nullable(),
    ),
  message: z
    .string()
    .trim()
    .max(4000, "Please keep your message under 4,000 characters.")
    .transform((v) => (v === "" ? null : v))
    .nullable(),
  consentContact: z.literal(true, {
    message: "We need your permission to reply to this enquiry.",
  }),
  consentUpdates: z.boolean(),
  sourcePath: optionalText(200),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export type EnquiryFieldErrors = Partial<Record<keyof EnquiryInput, string>>;

export type EnquiryFormState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string; fieldErrors?: EnquiryFieldErrors };

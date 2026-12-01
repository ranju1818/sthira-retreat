import { z } from "zod";

/**
 * Shared enquiry definitions. Safe to import from client components:
 * no secrets, no server-only code.
 */

export const ENQUIRY_TYPES = [
  "general",
  "retreat",
  "private_yoga",
  "private_experience",
  "partnership",
] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const ENQUIRY_TYPE_LABELS: Record<EnquiryType, string> = {
  general: "General enquiry",
  retreat: "Retreat interest",
  private_yoga: "Private yoga session",
  private_experience: "Private wellness experience",
  partnership: "Partnership or collaboration",
};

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
export const TYPES_WITH_PLANNING: EnquiryType[] = ["retreat", "private_yoga", "private_experience"];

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

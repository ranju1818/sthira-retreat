"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public";
import { getIpHashSalt } from "@/lib/env";
import { sendEnquiryNotification } from "@/lib/email";
import { enquirySchema, type EnquiryFieldErrors, type EnquiryFormState } from "@/lib/enquiry";

const GENERIC_ERROR =
  "We couldn’t send your enquiry just now. Nothing was saved. Please try again in a moment.";

/** Humans take longer than this to fill in a form. */
const MIN_FILL_TIME_MS = 2500;

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function hashClientIp(): Promise<string | null> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip");
  if (!ip) return null;
  return createHash("sha256").update(`${getIpHashSalt()}:${ip}`).digest("hex");
}

/**
 * Saves an enquiry. Success is only ever returned after the database has
 * confirmed the insert.
 */
export async function submitEnquiry(
  _previous: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  // Spam checks. A filled honeypot or an instant submission is not saved.
  if (text(formData, "company_website") !== "") {
    return { status: "error", message: GENERIC_ERROR };
  }
  const startedAt = Number(text(formData, "started_at"));
  if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return {
      status: "error",
      message: "That was very quick. Please check your details and send the form again.",
    };
  }

  const parsed = enquirySchema.safeParse({
    type: text(formData, "type"),
    name: text(formData, "name"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    country: text(formData, "country"),
    timing: text(formData, "timing"),
    participants: text(formData, "participants"),
    message: text(formData, "message"),
    consentContact: formData.get("consentContact") === "on",
    consentUpdates: formData.get("consentUpdates") === "on",
    sourcePath: text(formData, "sourcePath"),
  });

  if (!parsed.success) {
    const fieldErrors: EnquiryFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof EnquiryFieldErrors | undefined;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors,
    };
  }

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Enquiries are not open on this preview yet. Nothing was saved.",
    };
  }

  const input = parsed.data;
  const { data: id, error } = await supabase.rpc("submit_enquiry", {
    p_type: input.type,
    p_name: input.name,
    p_email: input.email,
    p_phone: input.phone,
    p_country: input.country,
    p_timing: input.timing,
    p_participants: input.participants,
    p_message: input.message,
    p_consent_contact: input.consentContact,
    p_consent_updates: input.consentUpdates,
    p_source_path: input.sourcePath,
    p_ip_hash: await hashClientIp(),
  });

  if (error || typeof id !== "string") {
    if (error?.message?.includes("rate_limited")) {
      return {
        status: "error",
        message:
          "We’ve received several enquiries from you in a short time. Please wait an hour before sending another.",
      };
    }
    // Log the failure class only. Never log what the visitor typed.
    console.error("[enquiry] save failed:", error?.code ?? "no id returned");
    return { status: "error", message: GENERIC_ERROR };
  }

  await sendEnquiryNotification({
    id,
    type: input.type,
    name: input.name,
    email: input.email,
    country: input.country,
    participants: input.participants,
    timing: input.timing,
  });

  return { status: "success" };
}

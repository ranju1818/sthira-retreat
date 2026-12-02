import "server-only";
import { getEmailConfig } from "@/lib/env";
import { ENQUIRY_ROUTE_LABELS, ENQUIRY_TYPE_LABELS, ENQUIRY_TYPE_ROUTE, type EnquiryType } from "@/lib/enquiry";
import { site } from "@/content/site";

/**
 * Notifies operators that an enquiry was saved. The email carries only what is
 * needed to triage (who, what kind, how many, when). The message body stays in
 * the database and is read in /admin.
 *
 * Returns false when email is not configured or sending fails. A failed
 * notification never changes the outcome for the visitor: the enquiry is
 * already saved.
 */
export async function sendEnquiryNotification(enquiry: {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  country: string | null;
  participants: number | null;
  timing: string | null;
}): Promise<boolean> {
  const route = ENQUIRY_TYPE_ROUTE[enquiry.type];
  const config = getEmailConfig(route);
  if (!config) return false;

  const adminUrl = `${site.url}/admin/enquiries/${enquiry.id}`;
  const lines = [
    `A new enquiry was received through the ${site.name} website.`,
    ``,
    `Category: ${ENQUIRY_TYPE_LABELS[enquiry.type]}`,
    `For: ${ENQUIRY_ROUTE_LABELS[route]}`,
    `Name: ${enquiry.name}`,
    enquiry.country ? `Country: ${enquiry.country}` : null,
    enquiry.participants ? `Participants: ${enquiry.participants}` : null,
    enquiry.timing ? `Preferred timing: ${enquiry.timing}` : null,
    ``,
    `Read the full enquiry and reply: ${adminUrl}`,
  ].filter((l): l is string => l !== null);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: config.to,
        reply_to: enquiry.email,
        subject: `New enquiry (${ENQUIRY_TYPE_LABELS[enquiry.type]}) from ${enquiry.name}`,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("[email] notification rejected, status", response.status);
      return false;
    }
    return true;
  } catch {
    console.error("[email] notification failed to send");
    return false;
  }
}

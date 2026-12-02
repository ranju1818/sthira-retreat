import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addEnquiryNote, deleteEnquiry, updateEnquiryStatus } from "@/app/admin/actions";
import { SubmitButton, adminInputClass, adminLabelClass } from "@/components/admin-ui";
import { requireAdmin, formatDateTime } from "@/lib/admin";
import { isRouteConfigured } from "@/lib/env";
import {
  ENQUIRY_STATUSES,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_ROUTE_LABELS,
  ENQUIRY_TYPE_LABELS,
  ENQUIRY_TYPE_ROUTE,
  type EnquiryStatus,
  type EnquiryType,
} from "@/lib/enquiry";

export const metadata: Metadata = { title: "Enquiry" };

const messages: Record<string, { tone: "ok" | "error"; text: string }> = {
  "saved=status": { tone: "ok", text: "Status updated." },
  "saved=note": { tone: "ok", text: "Note added." },
  "error=status": { tone: "error", text: "The status could not be updated. Please try again." },
  "error=note": { tone: "error", text: "The note could not be saved. Notes need some text, up to 4,000 characters." },
  "error=delete": { tone: "error", text: "Nothing was deleted. Type DELETE in capitals to confirm." },
};

export default async function AdminEnquiryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [{ data: enquiry }, { data: notes }] = await Promise.all([
    supabase.from("enquiries").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("enquiry_notes")
      .select("id, body, author_email, created_at")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: true }),
  ]);
  if (!enquiry) notFound();

  const message = query.saved ? messages[`saved=${query.saved}`] : query.error ? messages[`error=${query.error}`] : null;

  const route = ENQUIRY_TYPE_ROUTE[enquiry.type as EnquiryType] ?? "shared";
  const details: { label: string; value: React.ReactNode }[] = [
    {
      label: "Routed to",
      value: `${ENQUIRY_ROUTE_LABELS[route]} (${
        isRouteConfigured(route) ? "own notification recipients set" : "no separate recipients yet, default inbox used"
      })`,
    },
    { label: "Email", value: <a href={`mailto:${enquiry.email}`} className="link">{enquiry.email}</a> },
    { label: "Phone", value: enquiry.phone ? <a href={`tel:${enquiry.phone}`} className="link">{enquiry.phone}</a> : "Not given" },
    { label: "Country", value: enquiry.country ?? "Not given" },
    { label: "Preferred timing", value: enquiry.timing ?? "Not given" },
    { label: "Number of people", value: enquiry.participants ?? "Not given" },
    { label: "Sent from", value: enquiry.source_path ?? "Unknown" },
    { label: "Consent to reply", value: enquiry.consent_contact ? "Yes" : "No" },
    { label: "Wants retreat date updates", value: enquiry.consent_updates ? "Yes" : "No" },
    { label: "Received", value: formatDateTime(enquiry.created_at) },
    { label: "Last updated", value: formatDateTime(enquiry.updated_at) },
  ];

  return (
    <div className="max-w-5xl">
      <p className="text-[0.875rem]">
        <Link href="/admin/enquiries" className="link">
          All enquiries
        </Link>
      </p>
      <h1 className="mt-3 font-serif text-[2.25rem] leading-tight">{enquiry.name}</h1>
      <p className="mt-1 text-ink-soft">{ENQUIRY_TYPE_LABELS[enquiry.type as EnquiryType]}</p>

      {message ? (
        <p
          role={message.tone === "ok" ? "status" : "alert"}
          className={`mt-5 border bg-ivory-deep px-4 py-3 ${message.tone === "ok" ? "border-olive/40" : "border-danger/50 text-danger"}`}
        >
          {message.text}
        </p>
      ) : null}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <section aria-labelledby="message-heading">
            <h2 id="message-heading" className="font-serif text-[1.5rem]">
              Message
            </h2>
            <div className="mt-3 whitespace-pre-wrap break-words border border-line bg-ivory-deep px-5 py-5">
              {enquiry.message ?? <span className="text-ink-soft">No message was included.</span>}
            </div>
          </section>

          <section aria-labelledby="details-heading" className="mt-10">
            <h2 id="details-heading" className="font-serif text-[1.5rem]">
              Details
            </h2>
            <dl className="mt-3 border-t border-line">
              {details.map((detail) => (
                <div key={detail.label} className="grid gap-1 border-b border-line py-2.5 sm:grid-cols-[13rem_1fr]">
                  <dt className="text-ink-soft">{detail.label}</dt>
                  <dd className="break-words">{detail.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="notes-heading" className="mt-10">
            <h2 id="notes-heading" className="font-serif text-[1.5rem]">
              Internal notes
            </h2>
            <p className="mt-1 text-[0.875rem] text-ink-soft">Only admins can see these. They are never sent to the enquirer.</p>
            {notes && notes.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {notes.map((note) => (
                  <li key={note.id} className="border border-line px-4 py-3">
                    <p className="whitespace-pre-wrap break-words">{note.body}</p>
                    <p className="mt-2 text-[0.8125rem] text-ink-soft">
                      {note.author_email ?? "Admin"}, {formatDateTime(note.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-ink-soft">No notes yet.</p>
            )}
            <form action={addEnquiryNote} className="mt-5">
              <input type="hidden" name="id" value={enquiry.id} />
              <label htmlFor="note-body" className={adminLabelClass}>
                Add a note
              </label>
              <textarea id="note-body" name="body" rows={3} required maxLength={4000} className={adminInputClass} />
              <div className="mt-3">
                <SubmitButton>Add note</SubmitButton>
              </div>
            </form>
          </section>
        </div>

        <aside className="space-y-8">
          <section aria-labelledby="status-heading" className="border border-line px-5 py-5">
            <h2 id="status-heading" className="font-serif text-[1.5rem]">
              Lead status
            </h2>
            <form action={updateEnquiryStatus} className="mt-3">
              <input type="hidden" name="id" value={enquiry.id} />
              <label htmlFor="status" className={adminLabelClass}>
                Status
              </label>
              <select id="status" name="status" defaultValue={enquiry.status} className={adminInputClass}>
                {ENQUIRY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {ENQUIRY_STATUS_LABELS[status as EnquiryStatus]}
                  </option>
                ))}
              </select>
              <div className="mt-4">
                <SubmitButton>Update status</SubmitButton>
              </div>
            </form>
          </section>

          <section aria-labelledby="reply-heading" className="border border-line px-5 py-5">
            <h2 id="reply-heading" className="font-serif text-[1.5rem]">
              Reply
            </h2>
            <p className="mt-2 text-ink-soft">Replies are sent from your own email. Mark the enquiry as contacted afterwards.</p>
            <a
              href={`mailto:${enquiry.email}?subject=${encodeURIComponent("Your enquiry")}`}
              className="mt-4 inline-flex border border-charcoal/50 px-5 py-2.5 text-[0.75rem] font-medium uppercase leading-none tracking-[0.12em] transition-colors hover:bg-charcoal hover:text-ivory"
            >
              Write an email
            </a>
          </section>

          <details className="border border-line px-5 py-4">
            <summary className="cursor-pointer text-danger">Delete this enquiry</summary>
            <p className="mt-3 text-ink-soft">
              Permanently removes the enquiry and its notes, for example when someone asks for their data to be erased.
              This cannot be undone.
            </p>
            <form action={deleteEnquiry} className="mt-3">
              <input type="hidden" name="id" value={enquiry.id} />
              <label htmlFor="confirm" className={adminLabelClass}>
                Type DELETE to confirm
              </label>
              <input id="confirm" name="confirm" type="text" autoComplete="off" required className={adminInputClass} />
              <div className="mt-3">
                <SubmitButton tone="danger" pendingLabel="Deleting">
                  Delete permanently
                </SubmitButton>
              </div>
            </form>
          </details>
        </aside>
      </div>
    </div>
  );
}

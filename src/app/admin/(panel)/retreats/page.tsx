import type { Metadata } from "next";
import Link from "next/link";
import { updateRetreat } from "@/app/admin/actions";
import { AdminNotice } from "@/components/admin-notice";
import { SubmitButton, adminInputClass, adminLabelClass } from "@/components/admin-ui";
import { requireAdmin, formatDateTime } from "@/lib/admin";

export const metadata: Metadata = { title: "Retreats" };

export default async function AdminRetreatsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const query = await searchParams;
  const { data: retreats } = await supabase.from("retreats").select("*").order("sort_order");

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-[2.25rem] leading-tight">Retreats</h1>
      <p className="mt-1 text-ink-soft">
        Headline details and status for each retreat. The day-by-day programme is edited in code for now.
      </p>
      <AdminNotice saved={query.saved} error={query.error} />

      {(retreats ?? []).map((retreat) => (
        <form key={retreat.slug} action={updateRetreat} className="mt-8 border border-line px-5 py-6 sm:px-7">
          <input type="hidden" name="slug" value={retreat.slug} />
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-[1.6rem]">{retreat.title}</h2>
            <Link href={`/retreats/${retreat.slug}`} prefetch={false} className="link text-[0.875rem]">
              View page
            </Link>
          </div>
          <p className="text-[0.8125rem] text-ink-soft">Last updated {formatDateTime(retreat.updated_at)}</p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor={`title-${retreat.slug}`} className={adminLabelClass}>Title</label>
              <input id={`title-${retreat.slug}`} name="title" defaultValue={retreat.title} required maxLength={140} className={adminInputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`summary-${retreat.slug}`} className={adminLabelClass}>Summary</label>
              <textarea id={`summary-${retreat.slug}`} name="summary" defaultValue={retreat.summary} required maxLength={600} rows={3} className={adminInputClass} />
            </div>
            <div>
              <label htmlFor={`location-${retreat.slug}`} className={adminLabelClass}>Setting</label>
              <input id={`location-${retreat.slug}`} name="location" defaultValue={retreat.location} maxLength={140} className={adminInputClass} />
            </div>
            <div>
              <label htmlFor={`duration-${retreat.slug}`} className={adminLabelClass}>Format</label>
              <input id={`duration-${retreat.slug}`} name="duration" defaultValue={retreat.duration} maxLength={140} className={adminInputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`group-${retreat.slug}`} className={adminLabelClass}>Group size</label>
              <input id={`group-${retreat.slug}`} name="group_size" defaultValue={retreat.group_size} maxLength={140} className={adminInputClass} />
            </div>
            <div>
              <label htmlFor={`status-${retreat.slug}`} className={adminLabelClass}>Publication</label>
              <select id={`status-${retreat.slug}`} name="status" defaultValue={retreat.status} className={adminInputClass}>
                <option value="published">Published (visible on the website)</option>
                <option value="draft">Draft (hidden from the website)</option>
              </select>
            </div>
            <div>
              <label htmlFor={`confirmation-${retreat.slug}`} className={adminLabelClass}>Confirmation</label>
              <select id={`confirmation-${retreat.slug}`} name="confirmation" defaultValue={retreat.confirmation} className={adminInputClass}>
                <option value="proposed">Proposed (shown with a Proposed label)</option>
                <option value="confirmed">Confirmed</option>
              </select>
              <p className="mt-1.5 text-[0.8125rem] text-ink-soft">
                Only choose Confirmed once dates, venue and terms are agreed.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <SubmitButton>Save retreat</SubmitButton>
          </div>
        </form>
      ))}
    </div>
  );
}

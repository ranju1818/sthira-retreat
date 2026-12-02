import type { Metadata } from "next";
import { createPractitioner, deletePractitioner, updatePractitioner } from "@/app/admin/actions";
import { AdminNotice } from "@/components/admin-notice";
import { SubmitButton, adminInputClass, adminLabelClass } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Practitioners" };

type Row = {
  slug: string;
  name: string;
  role: string;
  summary: string;
  website_url: string | null;
  approval: string;
  is_visible: boolean;
};

function Fields({ row, prefix }: { row?: Row; prefix: string }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor={`${prefix}-name`} className={adminLabelClass}>Name</label>
        <input id={`${prefix}-name`} name="name" defaultValue={row?.name} required maxLength={140} className={adminInputClass} />
      </div>
      <div>
        <label htmlFor={`${prefix}-role`} className={adminLabelClass}>Role</label>
        <input id={`${prefix}-role`} name="role" defaultValue={row?.role} required maxLength={140} className={adminInputClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-summary`} className={adminLabelClass}>Introduction</label>
        <textarea id={`${prefix}-summary`} name="summary" defaultValue={row?.summary} maxLength={800} rows={3} className={adminInputClass} />
        <p className="mt-1.5 text-[0.8125rem] text-ink-soft">
          Only publish biography details and qualifications the practitioner has approved.
        </p>
      </div>
      <div>
        <label htmlFor={`${prefix}-website`} className={adminLabelClass}>Website (optional)</label>
        <input id={`${prefix}-website`} name="website_url" type="url" defaultValue={row?.website_url ?? ""} placeholder="https://" maxLength={300} className={adminInputClass} />
      </div>
      <div>
        <label htmlFor={`${prefix}-approval`} className={adminLabelClass}>Approval</label>
        <select id={`${prefix}-approval`} name="approval" defaultValue={row?.approval ?? "proposed"} className={adminInputClass}>
          <option value="proposed">Proposed (not yet asked or agreed)</option>
          <option value="awaiting_approval">Awaiting their confirmation</option>
          <option value="approved">Approved by the practitioner</option>
        </select>
      </div>
      <label className="flex items-start gap-3 sm:col-span-2">
        <input type="checkbox" name="is_visible" defaultChecked={row?.is_visible ?? false} className="mt-1 h-4 w-4 accent-olive" />
        <span>
          Show on the public website
          <span className="block text-[0.8125rem] text-ink-soft">
            Until approved, the person is shown with a Proposed or Awaiting confirmation label.
          </span>
        </span>
      </label>
    </div>
  );
}

export default async function AdminPractitionersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const query = await searchParams;
  const { data } = await supabase.from("practitioners").select("*").order("sort_order");
  const practitioners = (data ?? []) as Row[];

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-[2.25rem] leading-tight">Practitioners</h1>
      <p className="mt-1 text-ink-soft">
        The wider practitioner network shown on the website, with each person’s approval state. Ranjith and George are introduced as the two partners from the brand configuration (src/content/brand.ts), so their rows here are not shown in the network list.
      </p>
      <AdminNotice saved={query.saved} error={query.error} />

      {practitioners.map((row) => (
        <section key={row.slug} aria-label={row.name} className="mt-6 border border-line px-5 py-5 sm:px-7">
          <form action={updatePractitioner}>
            <input type="hidden" name="slug" value={row.slug} />
            <Fields row={row} prefix={row.slug} />
            <div className="mt-5">
              <SubmitButton>Save {row.name}</SubmitButton>
            </div>
          </form>
          <details className="mt-5 border-t border-line pt-4">
            <summary className="cursor-pointer text-[0.875rem] text-danger">Remove {row.name}</summary>
            <form action={deletePractitioner} className="mt-3">
              <input type="hidden" name="slug" value={row.slug} />
              <p className="mb-3 text-ink-soft">This removes the person from the website and from this list.</p>
              <SubmitButton tone="danger" pendingLabel="Removing">
                Remove permanently
              </SubmitButton>
            </form>
          </details>
        </section>
      ))}

      <section aria-labelledby="add-heading" className="mt-10 border border-charcoal/30 bg-ivory-deep px-5 py-6 sm:px-7">
        <h2 id="add-heading" className="font-serif text-[1.6rem]">
          Add a practitioner
        </h2>
        <form action={createPractitioner} className="mt-5">
          <Fields prefix="new" />
          <div className="mt-5">
            <SubmitButton>Add practitioner</SubmitButton>
          </div>
        </form>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import { updateExperience } from "@/app/admin/actions";
import { AdminNotice } from "@/components/admin-notice";
import { SubmitButton, adminInputClass, adminLabelClass } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Experiences" };

export default async function AdminExperiencesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const query = await searchParams;
  const { data: experiences } = await supabase.from("experiences").select("*").order("sort_order");

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-[2.25rem] leading-tight">Experiences</h1>
      <p className="mt-1 text-ink-soft">
        Titles and summaries shown on the website. Set an experience to draft to hide it everywhere.
      </p>
      <AdminNotice saved={query.saved} error={query.error} />

      {(experiences ?? []).map((experience) => (
        <form key={experience.slug} action={updateExperience} className="mt-6 border border-line px-5 py-5 sm:px-7">
          <input type="hidden" name="slug" value={experience.slug} />
          <div className="grid gap-5 sm:grid-cols-[1fr_15rem]">
            <div>
              <label htmlFor={`title-${experience.slug}`} className={adminLabelClass}>Title</label>
              <input id={`title-${experience.slug}`} name="title" defaultValue={experience.title} required maxLength={140} className={adminInputClass} />
            </div>
            <div>
              <label htmlFor={`status-${experience.slug}`} className={adminLabelClass}>Publication</label>
              <select id={`status-${experience.slug}`} name="status" defaultValue={experience.status} className={adminInputClass}>
                <option value="published">Published</option>
                <option value="draft">Draft (hidden)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`summary-${experience.slug}`} className={adminLabelClass}>Summary</label>
              <textarea id={`summary-${experience.slug}`} name="summary" defaultValue={experience.summary} required maxLength={600} rows={2} className={adminInputClass} />
            </div>
          </div>
          <div className="mt-5">
            <SubmitButton>Save {experience.title.toLowerCase()}</SubmitButton>
          </div>
        </form>
      ))}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin, formatDateTime } from "@/lib/admin";
import {
  ENQUIRY_STATUSES,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_TYPES,
  ENQUIRY_TYPE_LABELS,
  type EnquiryStatus,
  type EnquiryType,
} from "@/lib/enquiry";

export const metadata: Metadata = { title: "Overview" };

type Metrics = {
  total: number;
  last_7_days: number;
  last_30_days: number;
  by_status: Partial<Record<EnquiryStatus, number>>;
  by_type: Partial<Record<EnquiryType, number>>;
};

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();

  const [{ data: metricsData }, { data: recent }, { data: practitioners }, { data: retreats }] = await Promise.all([
    supabase.rpc("enquiry_metrics"),
    supabase
      .from("enquiries")
      .select("id, created_at, name, type, status")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("practitioners").select("approval"),
    supabase.from("retreats").select("status, confirmation"),
  ]);

  const metrics = (metricsData ?? { total: 0, last_7_days: 0, last_30_days: 0, by_status: {}, by_type: {} }) as Metrics;
  const awaitingApproval = (practitioners ?? []).filter((p) => p.approval !== "approved").length;
  const proposedRetreats = (retreats ?? []).filter((r) => r.confirmation === "proposed").length;

  const headline = [
    { label: "New, awaiting reply", value: metrics.by_status.new ?? 0, href: "/admin/enquiries?status=new" },
    { label: "Last 7 days", value: metrics.last_7_days },
    { label: "Last 30 days", value: metrics.last_30_days },
    { label: "All enquiries", value: metrics.total, href: "/admin/enquiries" },
  ];

  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-[2.25rem] leading-tight">Overview</h1>
      <p className="mt-1 text-ink-soft">Enquiries and content at a glance.</p>

      <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
        {headline.map((item) => (
          <div key={item.label} className="bg-ivory px-5 py-5">
            <dt className="text-[0.8125rem] text-ink-soft">{item.label}</dt>
            <dd className="mt-1 font-serif text-[2.5rem] leading-none">
              {item.href ? (
                <Link href={item.href} className="link">
                  {item.value}
                </Link>
              ) : (
                item.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <section aria-labelledby="by-status">
          <h2 id="by-status" className="font-serif text-[1.5rem]">
            By status
          </h2>
          <dl className="mt-3 border-t border-line">
            {ENQUIRY_STATUSES.map((status) => (
              <div key={status} className="flex items-baseline justify-between border-b border-line py-2.5">
                <dt>
                  <Link href={`/admin/enquiries?status=${status}`} className="link">
                    {ENQUIRY_STATUS_LABELS[status]}
                  </Link>
                </dt>
                <dd className="tabular-nums">{metrics.by_status[status] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="by-type">
          <h2 id="by-type" className="font-serif text-[1.5rem]">
            By category
          </h2>
          <dl className="mt-3 border-t border-line">
            {ENQUIRY_TYPES.map((type) => (
              <div key={type} className="flex items-baseline justify-between border-b border-line py-2.5">
                <dt>
                  <Link href={`/admin/enquiries?type=${type}`} className="link">
                    {ENQUIRY_TYPE_LABELS[type]}
                  </Link>
                </dt>
                <dd className="tabular-nums">{metrics.by_type[type] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="recent" className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recent" className="font-serif text-[1.5rem]">
            Latest enquiries
          </h2>
          <Link href="/admin/enquiries" className="link text-[0.875rem]">
            View all
          </Link>
        </div>
        {recent && recent.length > 0 ? (
          <ul className="mt-3 border-t border-line">
            {recent.map((enquiry) => (
              <li key={enquiry.id} className="border-b border-line">
                <Link
                  href={`/admin/enquiries/${enquiry.id}`}
                  className="grid gap-x-6 gap-y-1 py-3 hover:bg-ivory-deep sm:grid-cols-[1fr_14rem_7rem_10rem] sm:px-2"
                >
                  <span className="font-medium">{enquiry.name}</span>
                  <span className="text-ink-soft">{ENQUIRY_TYPE_LABELS[enquiry.type as EnquiryType]}</span>
                  <span>{ENQUIRY_STATUS_LABELS[enquiry.status as EnquiryStatus]}</span>
                  <span className="text-ink-soft sm:text-right">{formatDateTime(enquiry.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border border-line bg-ivory-deep px-5 py-6 text-ink-soft">
            No enquiries yet. They will appear here as soon as someone sends a form on the website.
          </p>
        )}
      </section>

      <section aria-labelledby="content" className="mt-10">
        <h2 id="content" className="font-serif text-[1.5rem]">
          Content to confirm
        </h2>
        <ul className="mt-3 border-t border-line">
          <li className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
            <Link href="/admin/retreats" className="link">
              Retreats still marked as proposed
            </Link>
            <span className="tabular-nums">{proposedRetreats}</span>
          </li>
          <li className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
            <Link href="/admin/practitioners" className="link">
              Practitioners not yet approved
            </Link>
            <span className="tabular-nums">{awaitingApproval}</span>
          </li>
        </ul>
      </section>
    </div>
  );
}

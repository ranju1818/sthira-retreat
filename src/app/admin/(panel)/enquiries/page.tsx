import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin, formatDateTime } from "@/lib/admin";
import {
  ENQUIRY_STATUSES,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_ROUTES,
  ENQUIRY_ROUTE_LABELS,
  ENQUIRY_TYPES,
  ENQUIRY_TYPE_LABELS,
  ENQUIRY_TYPE_ROUTE,
  isEnquiryRoute,
  isEnquiryType,
  typesForRoute,
  type EnquiryStatus,
  type EnquiryType,
} from "@/lib/enquiry";

export const metadata: Metadata = { title: "Enquiries" };

const PAGE_SIZE = 25;

function isStatus(value: unknown): value is EnquiryStatus {
  return typeof value === "string" && (ENQUIRY_STATUSES as readonly string[]).includes(value);
}

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; route?: string; page?: string; saved?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const status = isStatus(params.status) ? params.status : null;
  const type = isEnquiryType(params.type) ? params.type : null;
  // A category already implies who it is for, so the route filter only applies without one.
  const route = !type && isEnquiryRoute(params.route) ? params.route : null;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  let query = supabase
    .from("enquiries")
    .select("id, created_at, name, email, type, status, participants, country", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  if (type) query = query.eq("type", type);
  if (route) query = query.in("type", typesForRoute(route));
  const { data: enquiries, count, error } = await query;

  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const link = (next: { status?: string | null; type?: string | null; route?: string | null; page?: number }) => {
    const q = new URLSearchParams();
    const s = next.status === undefined ? status : next.status;
    // Choosing a category clears the route filter, and the other way round.
    const t = next.type === undefined ? (next.route ? null : type) : next.type;
    const r = next.route === undefined ? (next.type ? null : route) : next.route;
    if (s) q.set("status", s);
    if (t) q.set("type", t);
    if (r) q.set("route", r);
    if (next.page && next.page > 1) q.set("page", String(next.page));
    const qs = q.toString();
    return qs ? `/admin/enquiries?${qs}` : "/admin/enquiries";
  };

  const tab = (active: boolean) =>
    `shrink-0 border px-3 py-1.5 text-[0.8125rem] transition-colors ${
      active ? "border-olive bg-olive text-ivory" : "border-line hover:border-charcoal/50"
    }`;

  return (
    <div className="max-w-6xl">
      <h1 className="font-serif text-[2.25rem] leading-tight">Enquiries</h1>
      <p className="mt-1 text-ink-soft">
        {total} {total === 1 ? "enquiry" : "enquiries"}
        {status ? `, ${ENQUIRY_STATUS_LABELS[status].toLowerCase()}` : ""}
        {type ? `, ${ENQUIRY_TYPE_LABELS[type]}` : ""}
        {route ? `, for ${ENQUIRY_ROUTE_LABELS[route]}` : ""}
      </p>

      {params.saved === "deleted" ? (
        <p role="status" className="mt-5 border border-olive/40 bg-ivory-deep px-4 py-3">
          The enquiry and its notes were deleted.
        </p>
      ) : null}

      <nav aria-label="Filter by status" className="mt-6 flex gap-2 overflow-x-auto pb-1">
        <Link href={link({ status: null })} className={tab(!status)} aria-current={!status ? "true" : undefined}>
          All
        </Link>
        {ENQUIRY_STATUSES.map((s) => (
          <Link key={s} href={link({ status: s })} className={tab(status === s)} aria-current={status === s ? "true" : undefined}>
            {ENQUIRY_STATUS_LABELS[s]}
          </Link>
        ))}
      </nav>
      <nav aria-label="Filter by practice" className="mt-2 flex gap-2 overflow-x-auto pb-1">
        <Link href={link({ route: null, type: null })} className={tab(!route && !type)} aria-current={!route && !type ? "true" : undefined}>
          Everyone
        </Link>
        {ENQUIRY_ROUTES.map((r) => (
          <Link key={r} href={link({ route: r })} className={tab(route === r)} aria-current={route === r ? "true" : undefined}>
            For {ENQUIRY_ROUTE_LABELS[r]}
          </Link>
        ))}
      </nav>
      <nav aria-label="Filter by category" className="mt-2 flex gap-2 overflow-x-auto pb-1">
        <Link href={link({ type: null })} className={tab(!type)} aria-current={!type ? "true" : undefined}>
          All categories
        </Link>
        {ENQUIRY_TYPES.map((t) => (
          <Link key={t} href={link({ type: t })} className={tab(type === t)} aria-current={type === t ? "true" : undefined}>
            {ENQUIRY_TYPE_LABELS[t]}
          </Link>
        ))}
      </nav>

      {error ? (
        <p role="alert" className="mt-6 border border-danger/50 bg-ivory-deep px-4 py-3 text-danger">
          Enquiries could not be loaded. Please refresh the page.
        </p>
      ) : enquiries && enquiries.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-charcoal/30 text-[0.8125rem] text-ink-soft">
                <th scope="col" className="py-2 pr-4 font-medium">Name</th>
                <th scope="col" className="py-2 pr-4 font-medium">Status</th>
                <th scope="col" className="py-2 pr-4 font-medium">Category</th>
                <th scope="col" className="py-2 pr-4 font-medium">For</th>
                <th scope="col" className="py-2 pr-4 font-medium">People</th>
                <th scope="col" className="py-2 pr-4 font-medium">Country</th>
                <th scope="col" className="py-2 font-medium">Received</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id} className="border-b border-line hover:bg-ivory-deep">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    <Link href={`/admin/enquiries/${enquiry.id}`} className="link">
                      {enquiry.name}
                    </Link>
                    <span className="block text-[0.8125rem] font-normal text-ink-soft">{enquiry.email}</span>
                  </th>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[0.75rem] ${
                        enquiry.status === "new" ? "border-terracotta-deep text-terracotta-deep" : "border-line text-ink-soft"
                      }`}
                    >
                      {ENQUIRY_STATUS_LABELS[enquiry.status as EnquiryStatus]}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{ENQUIRY_TYPE_LABELS[enquiry.type as EnquiryType] ?? enquiry.type}</td>
                  <td className="py-3 pr-4 text-ink-soft">
                    {ENQUIRY_ROUTE_LABELS[ENQUIRY_TYPE_ROUTE[enquiry.type as EnquiryType]] ?? ""}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{enquiry.participants ?? ""}</td>
                  <td className="py-3 pr-4">{enquiry.country ?? ""}</td>
                  <td className="py-3 text-ink-soft">{formatDateTime(enquiry.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 border border-line bg-ivory-deep px-5 py-8 text-ink-soft">
          {status || type || route
            ? "No enquiries match these filters."
            : "No enquiries yet. They will appear here as soon as someone sends a form on the website."}
        </p>
      )}

      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-[0.875rem]">
          {page > 1 ? (
            <Link href={link({ page: page - 1 })} className="link">
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="text-ink-soft">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={link({ page: page + 1 })} className="link">
              Older
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}

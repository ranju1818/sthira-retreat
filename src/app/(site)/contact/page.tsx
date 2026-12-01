import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryFormFromQuery } from "@/components/enquiry-form";
import { PlainHero } from "@/components/sections";
import { Photo } from "@/components/ui";
import { site } from "@/content/site";
import { isSupabaseConfigured } from "@/lib/env";
import { ENQUIRY_TYPE_LABELS, type EnquiryType } from "@/lib/enquiry";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact STHIRA about retreats, private yoga, wellness experiences or partnerships in Malta. Register your interest in the proposed Malta retreat.",
  alternates: { canonical: "/contact" },
};

const reasons: { type: EnquiryType; body: string }[] = [
  { type: "retreat", body: "Be told first when retreat dates, venue and price are confirmed." },
  { type: "private_yoga", body: "One-to-one or small group yoga in Malta." },
  { type: "private_experience", body: "Sound, meditation, breath or a programme for your own group." },
  { type: "partnership", body: "Practitioners, venues and organisations who’d like to work with us." },
  { type: "general", body: "Anything else. We’re happy to hear from you." },
];

export default function ContactPage() {
  const enabled = isSupabaseConfigured();

  return (
    <>
      <PlainHero
        label="Contact"
        title="Start a conversation."
        lede="Use the form to ask a question or register your interest. We read every message ourselves and reply by email."
      />

      <section className="section-tight">
        <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <h2 className="sr-only">Enquiry form</h2>
            {/* The form preselects its type from the URL, which is only known at request time. */}
            <Suspense fallback={<div className="h-[40rem] animate-pulse bg-ivory-deep" aria-hidden />}>
              <EnquiryFormFromQuery enabled={enabled} sourcePath="/contact" />
            </Suspense>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <Photo slot="contact" sizes="(min-width: 1024px) 30vw, 100vw" className="hidden aspect-[4/5] lg:block" />
            <h2 className="display-3 lg:mt-10">What you can ask about</h2>
            <dl className="mt-6 border-t border-line">
              {reasons.map((reason) => (
                <div key={reason.type} className="border-b border-line py-4">
                  <dt className="font-medium">{ENQUIRY_TYPE_LABELS[reason.type]}</dt>
                  <dd className="mt-1 text-[0.9375rem] text-ink-soft">{reason.body}</dd>
                </div>
              ))}
            </dl>
            {site.contactEmail ? (
              <p className="mt-8 text-[0.9375rem]">
                Prefer email? Write to{" "}
                <a href={`mailto:${site.contactEmail}`} className="link">
                  {site.contactEmail}
                </a>
                .
              </p>
            ) : null}
            <p className="mt-8 text-[0.875rem] text-ink-soft">
              STHIRA does not take bookings or payments through this website. Sending an enquiry does not reserve a
              place.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}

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
    "Contact Anāhata Sound and Sthira Yoga about yoga, sound journeys, retreats, private experiences or partnerships in Malta.",
  alternates: { canonical: "/contact" },
};

const reasons: { type: EnquiryType; body: string }[] = [
  { type: "sound", body: "Sound journeys, sound baths and sound for groups with George. No yoga needed." },
  { type: "private_yoga", body: "Classes, private and group yoga, and yoga programmes with Ranjith." },
  { type: "yoga_sound", body: "Both practices in one session or one day." },
  { type: "retreat", body: "Be told first when Malta retreat dates, venue and price are confirmed." },
  { type: "international_retreat", body: "Register interest in future retreats outside Malta." },
  { type: "private_experience", body: "A session, a day or a retreat planned for your own group." },
  { type: "partnership", body: "Practitioners, venues and organisations who’d like to work with us." },
];

export default function ContactPage() {
  const enabled = isSupabaseConfigured();

  return (
    <>
      <PlainHero
        label="Contact"
        title="Start a conversation."
        lede="Choose what your enquiry is about and it will reach the right person: George for sound, Ranjith for yoga, both for anything shared."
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
              No bookings or payments are taken through this website, and sending an enquiry does not reserve a place.
              George’s private sound journeys are booked at anahatawithgeorge.com.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}

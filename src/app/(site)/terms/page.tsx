import type { Metadata } from "next";
import Link from "next/link";
import { DraftPolicy } from "@/components/draft-policy";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "Draft terms for using the Anāhata Sound and Sthira Yoga preview website. The site is enquiry-only: nothing can be booked or paid for here.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <DraftPolicy
      title="Terms and conditions"
      lede="The basis on which this website is offered while it is in preview."
    >
      <h2>About this website</h2>
      <p>
        This website presents Anāhata Sound, Sthira Yoga and the retreats the two practices are developing together, and
        lets you send an enquiry. The shared identity is a proposal and not a confirmed legal or commercial structure.
        The legal entity operating the website, its registered address and its registration details are to be confirmed before launch.
      </p>

      <h2>Enquiries are not bookings</h2>
      <p>
        Nothing can be booked or paid for through this website. Sending an enquiry or registering interest does not
        reserve a place, create a contract or commit either of us to anything. Any future booking will be made
        separately, in writing, on terms you will be able to read first.
      </p>

      <h2>Proposed programmes</h2>
      <p>
        Retreats, dates, venues, prices, inclusions and collaborating practitioners described on this website are
        proposed unless they are clearly stated to be confirmed. They may change or may not go ahead. Please do not
        book travel or accommodation on the strength of a proposed programme.
      </p>

      <h2>Collaborating practitioners</h2>
      <p>
        Some sessions are planned with independent practitioners who run their own practices. Where a collaboration is
        shown as proposed, the practitioner has not confirmed their involvement. Their own services, including any
        private sessions they offer, are separate from this website and are subject to their own terms. This includes the private sound journeys George
        Attard offers through anahatawithgeorge.com.
      </p>

      <h2>Retreat coordination</h2>
      <p>
        Retreat coordination is intended to be handled through Surf Creative Solutions, subject to final agreement. The
        organiser of any retreat, and the party you contract with, will be stated clearly before a place is sold.
      </p>

      <h2>Travel and package arrangements</h2>
      <p>
        If a retreat is sold together with accommodation, transport or other travel services, rules on package travel
        may apply, including Directive (EU) 2015/2302 as implemented in Malta. Those obligations, along with consumer
        cancellation rights, insurance and any licensing requirements, must be reviewed before any retreat is offered
        for sale.
      </p>

      <h2>Health and wellbeing</h2>
      <p>
        Yoga, breathwork, meditation and sound are offered as wellbeing practices. They are not medical treatment and
        nothing on this website is medical advice. If you are pregnant, injured or managing a health condition, speak
        to your doctor before taking part. You take part in any session at your own discretion and within your own
        limits.
      </p>

      <h2>Photography</h2>
      <p>
        Images on this preview include licensed stock photography and AI-generated editorial illustrations. They do not show our retreats,
        venues, teachers or guests.
      </p>

      <h2>Use of the website</h2>
      <p>
        You may browse this website and share links to it. Please do not misuse the enquiry forms, attempt to access
        the staff area, or copy the content for commercial use without permission.
      </p>

      <h2>Your information</h2>
      <p>
        How we handle personal information is described in the <Link href="/privacy">privacy information</Link>.
      </p>

      <h2>Governing law</h2>
      <p>The governing law and jurisdiction for these terms are to be confirmed with legal advice before launch.</p>
    </DraftPolicy>
  );
}

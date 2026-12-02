import type { Metadata } from "next";
import Link from "next/link";
import { DraftPolicy } from "@/components/draft-policy";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy information",
  description: "Draft privacy information for the Anāhata Sound and Sthira Yoga preview website: what is collected through enquiry forms, why, and your rights.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <DraftPolicy
      title="Privacy information"
      lede="How the personal information you share through this website is intended to be handled."
    >
      <h2>Who is responsible</h2>
      <p>
        This website presents two independent practices, Anāhata Sound and Sthira Yoga, and the retreats they are
        developing together. During this preview, enquiries are received and stored by Sthira Yoga, which operates the
        website. The legal entity, registered address and contact details of the data controller, and whether the two
        practices will be joint controllers, are to be confirmed before launch.
        {site.contactEmail ? (
          <>
            {" "}
            Until then, privacy questions can be sent to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
          </>
        ) : (
          <>
            {" "}
            Until then, privacy questions can be sent through the <Link href="/contact">contact form</Link>.
          </>
        )}
      </p>

      <h2>What we collect</h2>
      <p>We only collect what you choose to send through an enquiry form:</p>
      <ul>
        <li>Your name and email address</li>
        <li>Your phone number and country, if you provide them</li>
        <li>The type of enquiry, any preferred timing and the number of people</li>
        <li>Your message</li>
        <li>Whether you asked to be told when retreat dates are announced</li>
      </ul>
      <p>
        We ask you not to include medical or health information in the form. If something is relevant to your
        participation, we will arrange a private conversation.
      </p>
      <p>
        To limit spam, the website also stores a one-way, salted hash of the IP address an enquiry was sent from. The
        address itself is not stored and the hash is used only to limit how many enquiries can be sent in a short time.
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>To reply to your enquiry and take the steps you ask for. We rely on your consent, given when you send the form.</li>
        <li>To tell you about retreat dates, only if you ticked that option. You can withdraw at any time.</li>
        <li>To keep the website secure and prevent abuse. We rely on our legitimate interests.</li>
      </ul>
      <p>We do not sell personal information and we do not use it for advertising.</p>

      <h2>Who sees your enquiry</h2>
      <p>
        The form asks what your enquiry is about so that it can reach the practice it concerns: Anāhata Sound for sound,
        Sthira Yoga for yoga, and both for retreats and shared experiences. Sharing an enquiry with Anāhata Sound
        will only begin once both practices have agreed how enquiries are routed, and this notice will be updated
        before that happens. Bookings made on George Attard’s own website, anahatawithgeorge.com, are separate and are
        covered by that website’s own privacy information.
      </p>

      <h2>Who processes it for us</h2>
      <p>The website relies on a small number of service providers, each acting on our instructions:</p>
      <ul>
        <li>Supabase, which stores enquiries in a database</li>
        <li>Vercel, which hosts the website</li>
        <li>Resend, which delivers notification emails to the operators when an enquiry arrives, once email is switched on</li>
      </ul>
      <p>
        The hosting regions of these services, and any transfer of data outside the European Economic Area, are to be
        confirmed and documented before launch.
      </p>

      <h2>How long we keep it</h2>
      <p>
        The retention period has not been finalised. The working proposal is to delete enquiries 24 months after the
        last contact, or sooner if you ask.
      </p>

      <h2>Cookies and tracking</h2>
      <p>
        The public website does not set advertising or analytics cookies. The staff sign-in area uses cookies that are
        strictly necessary to keep an administrator signed in. If analytics are added later, this page will be updated
        and consent requested where required.
      </p>

      <h2>Your rights</h2>
      <p>
        Under the EU General Data Protection Regulation you can ask to see the information we hold about you, have it
        corrected or deleted, restrict or object to its use, receive a copy in a portable format, and withdraw consent
        at any time.
      </p>
      <p>
        You also have the right to complain to a data protection authority. In Malta this is the Office of the
        Information and Data Protection Commissioner.
      </p>

      <h2>Changes</h2>
      <p>This draft will be replaced by a reviewed privacy notice, with an effective date, before public launch.</p>
    </DraftPolicy>
  );
}

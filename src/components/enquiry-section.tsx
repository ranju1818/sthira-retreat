import type { ReactNode } from "react";
import { EnquiryForm } from "@/components/enquiry-form";
import { Reveal } from "@/components/reveal";
import { isSupabaseConfigured } from "@/lib/env";
import type { EnquiryType } from "@/lib/enquiry";

/**
 * Heading plus enquiry form. The form is only live when the backend is
 * configured, so a visitor is never told an enquiry was sent when it was not.
 */
export function EnquirySection({
  id,
  title,
  body,
  type,
  sourcePath,
  submitLabel,
  aside,
  surface = "ivory-deep",
}: {
  /** Must be unique across the whole site, not just the page. */
  id: string;
  title: ReactNode;
  body?: ReactNode;
  type: EnquiryType;
  sourcePath: string;
  submitLabel?: string;
  aside?: ReactNode;
  /** Use "ivory" when the section above is already ivory-deep. */
  surface?: "ivory" | "ivory-deep";
}) {
  return (
    <section id={id} className={`section scroll-mt-24 ${surface === "ivory" ? "border-t border-line bg-ivory" : "bg-ivory-deep"}`}>
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="display-2">{title}</h2>
            {body ? <p className="mt-6 max-w-[44ch] text-ink-soft">{body}</p> : null}
            {aside}
          </Reveal>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <EnquiryForm
            enabled={isSupabaseConfigured()}
            defaultType={type}
            types={[type]}
            sourcePath={sourcePath}
            submitLabel={submitLabel}
          />
        </div>
      </div>
    </section>
  );
}

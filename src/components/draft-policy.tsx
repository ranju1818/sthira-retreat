import type { ReactNode } from "react";
import { StatusTag } from "@/components/ui";
import { PlainHero } from "@/components/sections";

/** Shared frame for the privacy and terms pages while they are drafts. */
export function DraftPolicy({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <>
      <PlainHero label="Policies" title={title} lede={lede} />
      <section className="section-tight">
        <div className="shell">
          <div className="max-w-[68ch]">
            <div className="mb-12 border border-terracotta-deep/40 bg-ivory-deep px-6 py-6">
              <StatusTag>Draft for legal review</StatusTag>
              <p className="mt-4 text-[0.9375rem]">
                This page is a working draft prepared for the STHIRA preview. It has not been reviewed by a lawyer and
                is not yet in force. It must be reviewed and completed before STHIRA launches publicly or sells
                anything.
              </p>
            </div>
            <div className="rich">{children}</div>
          </div>
        </div>
      </section>
    </>
  );
}

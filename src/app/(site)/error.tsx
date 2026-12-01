"use client";

import { useEffect } from "react";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Report the failure class only. Error details may contain visitor input.
    console.error("[site] page failed to render", error instanceof Error ? error.name : "unknown");
  }, [error]);

  return (
    <section className="on-dark flex min-h-[80dvh] items-end bg-olive-deep text-ivory">
      <div className="shell pb-20 pt-40">
        <p className="label mb-6 text-sand">Something went wrong</p>
        <h1 className="display-1 max-w-[14ch]">A moment, please.</h1>
        <p className="lede mt-7 max-w-[46ch] text-ivory/85">
          This page couldn’t be loaded. Nothing you entered has been lost or sent. Please try again.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-10 inline-flex items-center justify-center bg-ivory px-7 py-4 text-[0.8125rem] font-medium uppercase leading-none tracking-[0.14em] text-olive-deep transition-colors duration-300 hover:bg-sand"
        >
          Try again
        </button>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { Wordmark } from "@/components/wordmark";
import { brand, practiceList } from "@/content/brand";
import { footerNav, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="on-dark bg-olive-deep text-ivory">
      <div className="shell pb-10 pt-20 md:pt-28">
        <p>
          <Wordmark size="footer" />
        </p>
        <p className="mt-6 max-w-[26ch] font-serif text-[1.6rem] italic leading-[1.25] text-sand">{brand.tagline}</p>

        {/* Both identities, side by side and equal. */}
        <div className="mt-14 grid gap-px border-y border-line-dark bg-line-dark sm:grid-cols-2">
          {practiceList.map((practice) => (
            <div key={practice.key} className="bg-olive-deep py-8 sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <p className="font-serif text-[1.75rem] leading-tight">
                <Link href={practice.href} className="transition-colors duration-200 hover:text-sand">
                  {practice.name}
                </Link>
              </p>
              <p className="mt-1.5 text-[0.9375rem] text-ivory/75">{practice.leadLine}</p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-ivory/85">
                <Link href={`/contact?type=${practice.key === "yoga" ? "private_yoga" : "sound"}`} className="link">
                  Enquire
                </Link>
                {practice.externalUrl ? (
                  <a
                    href={practice.externalUrl}
                    className="link inline-flex items-center gap-1.5"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {practice.externalLabel}
                    <ArrowUpRight aria-hidden size={14} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_1.6fr]">
          <div className="flex flex-col items-start gap-3 text-[0.9375rem] text-ivory/85">
            <Link href="/contact?type=retreat" className="link">
              Register interest in a retreat
            </Link>
            {site.contactEmail ? (
              <a href={`mailto:${site.contactEmail}`} className="link">
                {site.contactEmail}
              </a>
            ) : null}
            {site.instagramUrl ? (
              <a href={site.instagramUrl} className="link" target="_blank" rel="noopener noreferrer">
                Instagram<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3">
            {footerNav.map((group) => (
              <div key={group.heading}>
                <p className="label text-sand">{group.heading}</p>
                <ul className="mt-5 space-y-3 text-[0.9375rem]">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="text-ivory/85 transition-colors duration-200 hover:text-ivory">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-20 border-t border-line-dark pt-8 text-[0.8125rem] leading-relaxed text-ivory/70">
          <p className="max-w-[82ch]">
            This is a private preview.{" "}
            {brand.isProposal
              ? "The shared identity shown here is a proposal for both partners to review, not a confirmed legal or commercial structure. "
              : ""}
            Retreat dates, venues, prices and additional practitioners are proposed and not yet confirmed. Images
            include licensed stock photography and generated illustrations. They do not show our retreats, venues,
            teachers or guests. Yoga, breathwork and sound are not medical treatment.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <p>© Anāhata Sound and Sthira Yoga. Each practice keeps its own name and identity.</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <Link href="/privacy" className="link">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="link">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/credits" className="link">
                  Image credits
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

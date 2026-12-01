import Link from "next/link";
import { footerNav, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="on-dark bg-olive-deep text-ivory">
      <div className="shell pb-10 pt-20 md:pt-28">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_1.4fr]">
          <div>
            <p className="font-serif text-[2.75rem] font-medium uppercase leading-none tracking-[0.3em] md:text-[3.5rem]">
              Sthira
            </p>
            <p className="mt-8 max-w-[26ch] font-serif text-[1.6rem] italic leading-[1.25] text-sand">
              Rooted in stillness. Open to transformation.
            </p>
            <div className="mt-10 flex flex-col items-start gap-3 text-[0.9375rem] text-ivory/85">
              <Link href="/contact?type=retreat" className="link">
                Register interest in a retreat
              </Link>
              <Link href="/contact" className="link">
                Send an enquiry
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
          <p className="max-w-[78ch]">
            This is a preview. Retreat dates, venues, prices and collaborating practitioners are proposed and not yet
            confirmed. Photography is illustrative stock imagery and does not show STHIRA retreats, venues, teachers or
            guests. Yoga, breathwork and sound are not medical treatment.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <p>© STHIRA. All rights reserved.</p>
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

import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="on-dark flex min-h-[80dvh] items-end bg-olive-deep text-ivory">
      <div className="shell pb-20 pt-40">
        <p className="label mb-6 text-sand">Page not found</p>
        <h1 className="display-1 max-w-[14ch]">This path leads nowhere.</h1>
        <p className="lede mt-7 max-w-[46ch] text-ivory/85">
          The page you were looking for has moved or is not published. The homepage is a good place to begin again.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <ButtonLink href="/" variant="light">
            Back to home
          </ButtonLink>
          <ButtonLink href="/retreats" variant="outline-light" arrow={false}>
            Explore retreats
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

import { brand } from "@/content/brand";

/**
 * The shared wordmark, set in type. Temporary typography: neither practice's
 * real logo is used until its owner supplies and authorises it.
 * Both names are the same size and weight, so neither reads as the lead.
 */
export function Wordmark({ size = "header" }: { size?: "header" | "footer" }) {
  const scale =
    size === "footer"
      ? "text-[1.35rem] tracking-[0.15em] min-[380px]:text-[1.7rem] min-[380px]:tracking-[0.24em] sm:text-[2.4rem] md:text-[3rem]"
      : "text-[1.02rem] tracking-[0.2em] min-[400px]:text-[1.15rem] sm:text-[1.3rem] sm:tracking-[0.24em]";
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap font-serif font-medium uppercase leading-none ${scale}`}>
      {brand.wordmark.map((part, index) => (
        <span key={part} className="inline-flex items-baseline">
          {index > 0 ? (
            <span className="mx-[0.5em] font-sans text-[0.62em] font-normal tracking-normal opacity-70">{" × "}</span>
          ) : null}
          {/* Trailing letter-spacing is trimmed so the mark sits flush. */}
          <span className="-mr-[0.2em]">{part}</span>
        </span>
      ))}
    </span>
  );
}

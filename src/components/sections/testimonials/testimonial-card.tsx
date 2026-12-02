import Image from "next/image";
import { images } from "@/content/images";
import type { Testimonial } from "@/content/testimonials";
import { cn } from "@/lib/utils";

function initials(name: string) {
  const words = name
    .replace(/^the\s+/i, "")
    .replace(/&/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return words
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={cn("size-3.5", i < rating ? "text-saffron" : "text-ink/15")}
        >
          <path
            fill="currentColor"
            d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"
          />
        </svg>
      ))}
    </span>
  );
}

/**
 * One review card. Every card has exactly the same size and the same four
 * regions (CSS grid rows, components.css `.t-card`), whatever its content:
 *
 *   image band   the order, photographed (a tonal ground if there is none)
 *   identity     portrait (or initials) · name · order · date
 *   review       optional rating row (`showRating`), then the quote,
 *                clamped to five lines
 *   footer       category · optional verified note
 *
 * `showRating` is decided once for the whole row, so either every card
 * reserves the rating line or none does — the cards always align.
 */
export function TestimonialCard({
  item,
  showRating,
}: {
  item: Testimonial;
  showRating: boolean;
}) {
  const image = item.image ? images[item.image] : null;
  const meta = [item.order, item.date].filter(Boolean).join(" · ");

  return (
    <figure data-card="" className="t-card">
      {/* Image band */}
      <div className="t-band relative overflow-hidden rounded-[1rem] bg-[linear-gradient(135deg,var(--aurel-char),var(--aurel-smoke))]">
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 23rem, (min-width: 640px) 21rem, 80vw"
            className="t-zoom object-cover"
          />
        ) : null}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.45),transparent_55%)]"
        />
      </div>

      {/* Identity */}
      <figcaption className="flex items-center gap-4">
        <span className="t-portrait relative -mt-10 block size-16 shrink-0 overflow-hidden rounded-full bg-ink shadow-[0_0_0_4px_var(--aurel-porcelain)]">
          {item.portrait ? (
            <Image
              src={item.portrait.src}
              alt={item.portrait.alt}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_30%_25%,#3a2d26,var(--aurel-ink))] font-display text-xl font-bold tracking-wide text-cream [font-stretch:75%]"
            >
              {initials(item.name)}
            </span>
          )}
        </span>
        <span className="min-w-0 pt-1">
          <span className="block truncate text-base font-semibold text-ink">
            {item.name}
          </span>
          {meta ? (
            <span className="mt-0.5 block truncate text-sm text-ink-soft">{meta}</span>
          ) : null}
        </span>
      </figcaption>

      {/* Review */}
      <div className="t-review min-h-0">
        {showRating ? (
          <div className="mb-3 h-4">
            {item.rating ? <Stars rating={item.rating} /> : null}
          </div>
        ) : null}
        <blockquote className="relative">
          <span
            aria-hidden="true"
            className="accent absolute -top-1 -left-1 text-[2.6rem] leading-none text-persimmon"
          >
            “
          </span>
          <p className="t-quote pl-7 text-[1.0625rem] leading-[1.6] text-ink">
            {item.quote}
          </p>
        </blockquote>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-line-light pt-4">
        <span className="truncate rounded-full bg-ink/[0.06] px-3 py-1.5 text-xs font-semibold text-ink">
          {item.category}
        </span>
        {item.verified ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-ink-soft">
            <svg
              viewBox="0 0 12 12"
              className="size-3 text-persimmon-deep"
              aria-hidden="true"
            >
              <path
                d="M2.5 6.5l2.2 2.2 4.8-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
            {item.verified}
          </span>
        ) : null}
      </div>
    </figure>
  );
}

import { selectTestimonials, testimonialsSection } from "@/content/testimonials";
import { Heading } from "@/components/ui/heading";
import { TestimonialCard } from "@/components/sections/testimonials/testimonial-card";
import { TestimonialTrack } from "@/components/sections/testimonials/testimonial-track";

/**
 * Words from the table — the testimonials section.
 *
 * An espresso stage with warm, low light (persimmon only as an accent: the
 * heading's italic line, a hairline, the quote marks). Heading and lede sit
 * on one baseline above a fine rule; below it, a right-to-left marquee of
 * identical porcelain cards.
 *
 * Content comes only from `selectTestimonials()` (src/content/testimonials.ts):
 * approved reviews when there are any; the fictional preview set in local
 * development (or a staging build with TESTIMONIALS_PREVIEW=1); otherwise
 * nothing, and the section is not rendered.
 */
export function Testimonials() {
  const { items, isPreview } = selectTestimonials();
  if (items.length === 0) return null;
  const showRating = items.some((item) => item.rating);

  return (
    <section
      id={testimonialsSection.id}
      aria-labelledby="testimonials-title"
      data-preview={isPreview ? "fictional" : undefined}
      className="t-section relative overflow-hidden text-cream"
    >
      <div className="relative mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) pt-20 lg:pt-28">
        <div className="grid gap-6 border-b border-line-dark pb-10 md:grid-cols-12 md:items-end lg:pb-14">
          <Heading
            id="testimonials-title"
            lines={testimonialsSection.title}
            accentClassName="text-persimmon"
            className="text-[clamp(2.75rem,1.2rem+5.6vw,7rem)] md:col-span-7"
          />
          <p className="max-w-md text-base leading-relaxed text-cream/80 md:col-span-5 md:justify-self-end md:pb-2 lg:text-lg">
            {testimonialsSection.lede}
          </p>
        </div>
      </div>

      <div className="relative pt-12 pb-20 lg:pt-16 lg:pb-28">
        <TestimonialTrack
          label="Client reviews"
          cards={items.map((item, i) => (
            <TestimonialCard key={i} item={item} showRating={showRating} />
          ))}
        />
      </div>
    </section>
  );
}

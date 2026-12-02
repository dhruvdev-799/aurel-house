import { trust } from "@/content/home";
import { Heading } from "@/components/ui/heading";

/** Development builds show labelled placeholder slots; production never does. */
const showPlaceholders = process.env.NODE_ENV === "development";

/**
 * Act VII — why trust Aurel House. Porcelain. The 30+ years fact leads,
 * three working principles support it, then two slots that render ONLY
 * verified content: customer feedback (with permission) and credentials
 * (awards, press). Until those exist, production simply omits them.
 */
export function Trust() {
  const testimonials = trust.testimonials.filter((t) => t.verified);
  const credentials = trust.credentials.filter((c) => c.verified);

  return (
    <section
      id={trust.id}
      aria-labelledby="trust-title"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-porcelain px-(--aurel-gutter) py-20 text-ink lg:-mt-12 lg:rounded-t-[3rem] lg:py-28"
    >
      <div className="mx-auto grid max-w-(--aurel-max-width) gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <Heading
            id="trust-title"
            lines={trust.title}
            className="text-[clamp(3rem,1.4rem+5vw,7rem)]"
          />
          <p data-reveal="" className="mt-8 flex items-end gap-4">
            <span className="font-display text-[clamp(5rem,3rem+7vw,10rem)] leading-[0.75] font-bold text-persimmon-deep [font-stretch:75%]">
              {trust.stat.value}
            </span>
            <span className="max-w-[9rem] pb-2 text-base leading-snug text-ink-soft">
              {trust.stat.label}
            </span>
          </p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ul className="divide-y divide-line-light border-y border-line-light">
            {trust.points.map((point) => (
              <li
                key={point.title}
                data-reveal=""
                className="grid gap-1 py-5 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-baseline sm:gap-6"
              >
                <h3 className="text-[1.75rem] leading-none">{point.title}</h3>
                <p className="text-base text-ink-soft">{point.text}</p>
              </li>
            ))}
          </ul>

          {testimonials.length > 0 ? (
            <ul
              className="mt-10 grid gap-4 sm:grid-cols-2"
              aria-label="Customer feedback"
            >
              {testimonials.map((t) => (
                <li key={t.quote} className="rounded-stage bg-linen p-6">
                  <blockquote className="text-lg leading-snug">“{t.quote}”</blockquote>
                  {t.name || t.context ? (
                    <p className="mt-4 text-sm text-ink-soft">
                      {[t.name, t.context].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : showPlaceholders ? (
            <div className="mt-10 rounded-stage border-2 border-dashed border-persimmon-deep/50 p-6 text-sm text-ink-soft">
              <p className="font-semibold text-persimmon-deep">
                Development placeholder: not shown in production
              </p>
              <p className="mt-2">
                Customer feedback appears here once real, verified testimonials are added
                to <code>trust.testimonials</code> with <code>verified: true</code> (names
                only with permission).
              </p>
            </div>
          ) : null}

          {credentials.length > 0 ? (
            <ul className="mt-8 flex flex-wrap gap-3" aria-label="Credentials and press">
              {credentials.map((c) => (
                <li
                  key={c.label}
                  className="rounded-full bg-ink px-4 py-2 text-sm text-cream"
                >
                  {c.href ? <a href={c.href}>{c.label}</a> : c.label}
                  {c.detail ? <span className="text-ash"> · {c.detail}</span> : null}
                </li>
              ))}
            </ul>
          ) : showPlaceholders ? (
            <div className="mt-4 rounded-stage border-2 border-dashed border-line-light p-6 text-sm text-ink-soft">
              <p className="font-semibold">Development placeholder: credentials</p>
              <p className="mt-2">
                Verified awards, press mentions and business credentials appear here once
                added to <code>trust.credentials</code>.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

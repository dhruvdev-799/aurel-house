import Image from "next/image";
import { intro } from "@/content/home";
import { images } from "@/content/images";

/**
 * Act II — who we are, in one sentence. The first light scene: porcelain
 * rises over the dark hero with a rounded edge. Small photographs sit in
 * the line between the words (static, no scroll scrubbing).
 */
export function Intro() {
  return (
    <section
      id={intro.id}
      aria-label="About Aurel House"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-porcelain px-(--aurel-gutter) pt-20 pb-16 text-ink lg:-mt-12 lg:rounded-t-[3rem] lg:pt-28 lg:pb-20"
    >
      <div className="mx-auto max-w-(--aurel-max-width)">
        <p
          data-reveal=""
          className="max-w-[22ch] font-display text-[clamp(2.25rem,1rem+4.4vw,5.75rem)] leading-[0.98] font-bold tracking-[-0.015em] uppercase [font-stretch:75%] lg:max-w-none"
        >
          {intro.sentence.map((token, i) =>
            "text" in token ? (
              <span key={i}>{token.text} </span>
            ) : (
              <span
                key={i}
                aria-hidden="true"
                className="relative mr-[0.2em] inline-block h-[0.78em] w-[2.2em] overflow-hidden rounded-full align-[-0.06em]"
              >
                <Image
                  src={images[token.image].src}
                  alt=""
                  fill
                  sizes="10rem"
                  className="object-cover"
                />
              </span>
            ),
          )}
        </p>

        <dl className="mt-12 grid gap-6 border-t border-line-light pt-8 sm:grid-cols-3 lg:mt-16">
          {intro.facts.map((fact) => (
            <div key={fact.label} data-reveal="" className="flex items-end gap-4">
              <dt className="sr-only">{fact.label}</dt>
              <dd className="font-display text-[clamp(3.25rem,2rem+4vw,6rem)] leading-[0.8] font-bold text-persimmon-deep [font-stretch:75%]">
                {fact.value}
              </dd>
              <dd className="max-w-[13rem] pb-1 text-sm leading-snug text-ink-soft">
                {fact.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

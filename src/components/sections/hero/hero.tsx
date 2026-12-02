import { hero } from "@/content/home";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { Magnetic } from "@/components/interactive/magnetic";
import { HeroVideo } from "@/components/sections/hero/hero-video";

/**
 * Act I. The hero is complete in the server HTML: photograph (preloaded,
 * the LCP element), one headline, one sentence, two actions. A CSS-only
 * entrance (components.css) settles the photograph and lifts the headline
 * in under a second, starting on first paint — no JS, no curtain, no wait.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex h-svh min-h-[36rem] flex-col overflow-hidden bg-stage text-cream"
    >
      <div className="absolute inset-0">
        <div className="hero-media absolute inset-0">
          <Photo
            image={hero.image}
            sizes="100vw"
            fill
            preload
            quality={90}
            position="55% 60%"
          />
          {hero.video ? <HeroVideo video={hero.video} /> : null}
        </div>
        <div aria-hidden="true" className="shade-bottom absolute inset-0" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(to_bottom,rgb(18_14_12/0.6),transparent)]"
        />
      </div>

      <div className="relative z-10 mx-auto mt-auto w-full max-w-(--aurel-max-width) px-(--aurel-gutter) pb-16 lg:pb-20">
        <h1
          id="hero-title"
          className="font-display text-[clamp(2.9rem,0.6rem+8.6vw,10rem)] leading-[0.86] font-bold tracking-[-0.02em] whitespace-nowrap uppercase [font-stretch:75%]"
        >
          {hero.title.map((line, i) => (
            <span key={i} className="hero-line block overflow-hidden pb-[0.06em]">
              <span className="block">
                {line.map((segment, j) =>
                  segment.accent ? (
                    <span key={j} className="accent text-persimmon">
                      {segment.text}
                    </span>
                  ) : (
                    <span key={j}>{segment.text}</span>
                  ),
                )}
              </span>
              {i < hero.title.length - 1 ? " " : null}
            </span>
          ))}
        </h1>

        <span
          aria-hidden="true"
          className="hero-rule mt-8 block h-px w-full origin-left bg-persimmon/70"
        />

        <div className="hero-after mt-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-xl text-lg leading-snug text-cream/90">{hero.lede}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Magnetic>
              <ButtonLink href={hero.primary.href}>{hero.primary.label}</ButtonLink>
            </Magnetic>
            <ButtonLink
              href={hero.secondary.href}
              variant="link"
              className="text-sm font-semibold"
            >
              {hero.secondary.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

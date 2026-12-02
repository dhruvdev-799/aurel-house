import Image from "next/image";
import { hero } from "@/content/home";
import { images } from "@/content/images";
import { Heading } from "@/components/ui/heading";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { Magnetic } from "@/components/interactive/magnetic";
import { HeroMotion } from "@/components/sections/hero/hero-motion";
import { cn } from "@/lib/utils";

/**
 * Hero — "under the cloche".
 *
 * Opening (pure CSS, unchanged): the persimmon line draws, the piping
 * photograph opens outward from it, then lifts away — onto the same
 * photograph, now the full-bleed hero canvas, so the reveal lands on it.
 *
 * Frame 1: the hand-piped chocolate close-up fills the screen; the headline sits in its
 * dark lower-left. This is also the complete static hero (no JS, reduced
 * motion) and, with a gentle push-in, the mobile hero.
 *
 * Desktop scroll (<HeroMotion>): the sharp photograph draws into a cloche-
 * shaped window while the room around it softens into a blurred, darker
 * copy of the same scene (depth of field). The camera pushes in on the
 * piped chocolate, the persimmon line from the opening returns to trace the cloche,
 * the finished cake wipes up inside it, and three short chapters follow the
 * story. The page then melts into the next section on the same stage tone.
 */
/** Where the sharp, hand-piped chocolate fan sits in the hero photograph. */
const FOCUS = "55% 62%";

export function Hero() {
  const canvas = images[hero.canvas];
  const result = images[hero.result];

  return (
    <HeroMotion>
      {/* ---------- Opening (unchanged) ---------- */}
      <div className="hero-opening absolute inset-0 z-40 bg-stage" aria-hidden="true">
        <div className="hero-opening-image absolute inset-0">
          <Image
            src={canvas.src}
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: FOCUS }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgb(18_14_12/0.7)_95%)]" />
        </div>
        <div className="hero-opening-line absolute inset-x-0 top-1/2 h-[2px] bg-persimmon" />
      </div>

      {/* ---------- Depth: the room around the cloche (desktop sequence only) ---------- */}
      <div data-depth="" aria-hidden="true" className="hero-depth absolute inset-0">
        <div data-depth-a="" className="absolute -inset-[8%]">
          <Image
            src={canvas.src}
            alt=""
            fill
            sizes="30vw"
            className="object-cover blur-[28px] brightness-[0.42] saturate-[1.15]"
          />
        </div>
        <div data-depth-b="" className="absolute -inset-[8%] opacity-0">
          <Image
            src={result.src}
            alt=""
            fill
            sizes="30vw"
            className="object-cover blur-[34px] brightness-[0.36] saturate-[1.1]"
          />
        </div>
        <div className="hero-grain absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_30%,rgb(18_14_12/0.85)_100%)]" />
      </div>

      {/* ---------- Canvas: the chocolate close-up, later the cloche window ---------- */}
      <div data-canvas="" className="absolute inset-0 overflow-hidden">
        <div data-canvas-media="" className="absolute inset-0 origin-[55%_72%]">
          {/* Same source and sizes as the opening image: served from cache. */}
          <Image
            src={canvas.src}
            alt={canvas.alt}
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: FOCUS }}
          />
        </div>
        {/* The finished cake, wiped in over the piping as the scroll continues. */}
        {/* Sized to the cloche itself (not the screen), so the whole cake fits. */}
        <div data-canvas-result="" className="hero-result hero-arch-box absolute">
          <div data-result-media="" className="absolute inset-0">
            <Photo
              image={hero.result}
              sizes="(min-width: 1024px) 32vw, 100vw"
              fill
              quality={90}
              position="8% 50%"
            />
          </div>
        </div>
        {/* Grade: deep stage light from the lower left, where the type sits. */}
        <div
          data-grade=""
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(18_14_12/0.55)_0%,transparent_24%),linear-gradient(to_top,rgb(18_14_12/0.85)_0%,rgb(18_14_12/0.4)_36%,transparent_68%),linear-gradient(100deg,rgb(18_14_12/0.6)_0%,transparent_50%)]"
        />
        {/* Phones: the subject sits under the type, so the grade is deeper there. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.88)_0%,rgb(18_14_12/0.62)_42%,transparent_72%)] lg:hidden"
        />
      </div>

      {/* ---------- The cloche: sized in CSS, measured by GSAP, traced in persimmon ---------- */}
      <div
        data-arch=""
        aria-hidden="true"
        className="hero-arch hero-arch-box pointer-events-none absolute"
      >
        <div data-arch-line="" className="hero-arch-line absolute" />
      </div>

      {/* ---------- Type ---------- */}
      <div className="relative z-10 mx-auto flex h-full max-w-(--aurel-max-width) flex-col justify-between px-(--aurel-gutter) pt-28 pb-8 lg:pb-10">
        <div
          className="hero-in flex items-baseline justify-between gap-6"
          style={{ "--d": "0ms" } as React.CSSProperties}
        >
          <p data-hero-kicker="" className="text-sm text-cream/85">
            {hero.kicker}
          </p>
          <p data-hero-range="" className="hidden text-sm text-cream/70 lg:block">
            {hero.range}
          </p>
        </div>

        <div className="grid items-end gap-7 lg:grid-cols-12 lg:gap-6">
          <div data-hero-title="" className="origin-bottom-left lg:col-span-8">
            <Heading
              as="h1"
              id="hero-title"
              lines={hero.title}
              motion="hero"
              className="text-[clamp(3.25rem,1rem+8.4vw,10.75rem)] [text-shadow:0_2px_40px_rgb(18_14_12/0.35)]"
            />
          </div>

          <div className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <div className="hero-in" style={{ "--d": "380ms" } as React.CSSProperties}>
              {/* Chapter progress: three hairlines, filled as the story advances. */}
              <div aria-hidden="true" className="hero-progress mb-5 grid-cols-3 gap-2">
                {hero.chapters.map((_, i) => (
                  <span key={i} className="h-px overflow-hidden bg-cream/20">
                    <span
                      data-progress={i}
                      className="block h-full origin-left scale-x-0 bg-persimmon"
                    />
                  </span>
                ))}
              </div>
              <div className="grid">
                {hero.chapters.map((text, i) => (
                  <p
                    key={i}
                    data-chapter={i}
                    className={cn(
                      "max-w-sm text-base leading-relaxed text-cream/90 [grid-area:1/1] lg:text-lg",
                      i > 0 && "hero-alt",
                    )}
                  >
                    {text}
                  </p>
                ))}
              </div>
            </div>
            <div
              className="hero-in mt-7 flex flex-wrap items-center gap-x-6 gap-y-3"
              style={{ "--d": "460ms" } as React.CSSProperties}
            >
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
      </div>

      {/* Hand-off: the stage tone rises so the hero melts into the next section. */}
      <div
        data-hero-fade=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[40%] bg-[linear-gradient(to_top,var(--aurel-stage)_15%,transparent)] opacity-0"
      />
    </HeroMotion>
  );
}

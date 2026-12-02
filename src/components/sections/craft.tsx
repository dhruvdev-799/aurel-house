"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { craft } from "@/content/home";
import { images } from "@/content/images";
import { videos } from "@/content/media";
import { Heading } from "@/components/ui/heading";
import { Photo } from "@/components/media/photo";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/** A step's visual: its video loop when the client supplies one, else its photograph. */
function StepMedia({
  step,
  sizes,
}: {
  step: (typeof craft.steps)[number];
  sizes: string;
}) {
  if (step.video) {
    const video = videos[step.video];
    return (
      <video
        className="absolute inset-0 h-full w-full object-cover"
        poster={images[video.poster].src}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      >
        {video.sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
        ))}
      </video>
    );
  }
  return <Photo image={step.image} sizes={sizes} fill />;
}

/**
 * Act IV — how it is made. Dark, cinematic. Desktop: the media frame stays
 * in view (CSS sticky, no pin) while six short steps scroll past; the step
 * nearest the middle of the screen becomes active and its photograph (or
 * client video) crossfades in. Mobile: each step carries its own image.
 */
export function Craft() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = craft.steps[active] ?? craft.steps[0]!;

  return (
    <section
      id={craft.id}
      aria-labelledby="craft-title"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-stage px-(--aurel-gutter) py-20 text-cream lg:-mt-12 lg:rounded-t-[3rem] lg:py-28"
    >
      <div className="mx-auto max-w-(--aurel-max-width)">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="craft-title"
            lines={craft.title}
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <p className="max-w-xs text-base text-ash">{craft.intro}</p>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-6">
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-24 aspect-[5/4] overflow-hidden rounded-stage">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={current.title}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.7, ease }}
                >
                  <StepMedia step={current} sizes="(min-width: 1024px) 55vw, 0px" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute top-5 left-5 rounded-full bg-stage/70 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                {active + 1} / {craft.steps.length}
              </div>
            </div>
          </div>

          <ol className="lg:col-span-4 lg:col-start-9">
            {craft.steps.map((step, i) => (
              <li
                key={step.title}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                data-index={i}
                className={cn(
                  "border-t border-line-dark py-6 transition-opacity duration-500 lg:flex lg:min-h-[42svh] lg:flex-col lg:justify-center lg:py-10",
                  i === active ? "lg:opacity-100" : "lg:opacity-35",
                )}
              >
                <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-stage-sm lg:hidden">
                  <StepMedia step={step} sizes="100vw" />
                </div>
                <p className="text-sm font-semibold text-persimmon">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-[clamp(2rem,1.4rem+1.6vw,3rem)]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-cream/80">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

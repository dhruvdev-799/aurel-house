"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { process } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Photo } from "@/components/media/photo";
import { cn } from "@/lib/utils";

const ease = [0.76, 0, 0.24, 1] as const;

/**
 * How it is made — sticky storytelling on linen.
 *
 * Desktop: the visual on the left is CSS-sticky (no pinning, so normal
 * scrolling is never interrupted). An IntersectionObserver marks the step
 * crossing the middle of the screen as active; the photograph changes with
 * a mask wipe and the step copy brightens. A rail on the visual tracks
 * progress without numbering.
 * Mobile: a natural vertical sequence of photograph + text per step.
 */
export function Process() {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const stepsRef = useRef<HTMLOListElement>(null);
  const current = process.steps[active] ?? process.steps[0]!;

  useEffect(() => {
    const list = stepsRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting)
            setActive(Number((entry.target as HTMLElement).dataset.step));
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, []);

  return (
    <section
      id={process.id}
      aria-labelledby="process-title"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-linen text-ink lg:rounded-t-[3rem]"
    >
      <div className="mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) pt-20 pb-20 lg:pt-28 lg:pb-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="process-title"
            lines={process.title}
            // persimmon-deep: the bright accent is 2.8:1 on linen (below WCAG's 3:1).
            accentClassName="text-persimmon-deep"
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <p className="max-w-sm text-base leading-relaxed text-ink-soft">
            {process.lede}
          </p>
        </div>

        {/* Mobile and tablet: vertical sequence */}
        <ol className="mt-12 space-y-12 lg:hidden">
          {process.steps.map((step) => (
            <li key={step.title}>
              <div data-reveal="" className="overflow-hidden rounded-stage">
                <Photo
                  image={step.image}
                  ratio="4 / 3"
                  sizes="(min-width: 640px) 80vw, 100vw"
                />
              </div>
              <h3 className="mt-5 text-[2.5rem]">{step.title}</h3>
              <p className="mt-2 max-w-md text-base leading-relaxed text-ink-soft">
                {step.text}
              </p>
            </li>
          ))}
        </ol>

        {/* Desktop: sticky visual + scrolling steps */}
        <div className="mt-16 hidden grid-cols-12 gap-6 lg:grid">
          <div className="col-span-7">
            <div className="sticky top-[10svh] h-[80svh]">
              <div className="relative h-full overflow-hidden rounded-stage bg-smoke">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={current.title}
                    className="absolute inset-0"
                    initial={
                      reduceMotion ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }
                    }
                    animate={
                      reduceMotion ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }
                    }
                    exit={{ opacity: 1 }}
                    transition={{ duration: reduceMotion ? 0.2 : 0.9, ease }}
                  >
                    <motion.div
                      className="absolute inset-0"
                      initial={reduceMotion ? false : { scale: 1.15 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Photo image={current.image} sizes="58vw" fill />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.6),transparent_40%)]"
                />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={current.title}
                    aria-hidden="true"
                    className="absolute bottom-6 left-8 font-display text-[clamp(4rem,2rem+5vw,8rem)] leading-none font-bold text-cream uppercase [font-stretch:75%]"
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -20 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {current.title}
                  </motion.p>
                </AnimatePresence>

                {/* Progress rail */}
                <div
                  aria-hidden="true"
                  className="absolute top-8 right-8 bottom-8 flex flex-col gap-2"
                >
                  {process.steps.map((step, i) => (
                    <span
                      key={step.title}
                      className={cn(
                        "w-1 flex-1 rounded-full transition-colors duration-500",
                        i <= active ? "bg-persimmon" : "bg-cream/30",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <ol ref={stepsRef} className="col-span-4 col-start-9">
            {process.steps.map((step, i) => (
              <li
                key={step.title}
                data-step={i}
                aria-current={i === active ? "step" : undefined}
                className="flex min-h-[70svh] flex-col justify-center first:min-h-[50svh] first:justify-start first:pt-[18svh] last:min-h-[80svh]"
              >
                <h3
                  className={cn(
                    "text-[clamp(3rem,2rem+2.5vw,5rem)] transition-colors duration-500",
                    i === active ? "text-ink" : "text-ink/25",
                  )}
                >
                  {step.title}
                </h3>
                <p
                  className={cn(
                    "mt-4 max-w-sm text-lg leading-relaxed transition-[color,opacity] duration-500",
                    i === active
                      ? "text-ink-soft opacity-100"
                      : "text-ink-soft opacity-40",
                  )}
                >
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

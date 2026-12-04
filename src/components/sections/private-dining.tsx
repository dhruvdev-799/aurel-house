"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { privateDining } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { Magnetic } from "@/components/interactive/magnetic";
import { requestEnquiry } from "@/lib/enquiry-intent";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Private dining and bespoke experiences — an editorial composition.
 *
 * Heading and introduction, then two columns that never overlap: a
 * dedicated photograph (sticky on desktop, never taller than the window
 * below the header, so its caption stays in view) beside a structured list of the
 * six services. Hovering or focusing a service makes it the active one: a
 * plate slides behind it (Framer `layoutId`) and the photograph crossfades
 * to match. All six photographs are stacked in the frame from the start, so
 * a change never waits on a download. The list leads to one clear CTA.
 *
 * Every service is a real button that opens the enquiry form, pre-filled.
 * Nothing depends on hover: on touch screens the list is simply a list.
 * Entrances use the shared ScrollFX controller (`data-lines`, `data-reveal`).
 */
export function PrivateDining() {
  const reduceMotion = useReducedMotion();
  const items = privateDining.experiences;
  const [active, setActive] = useState(0);
  /**
   * True once the visitor has made a service active. Until then nothing that
   * reaches the server-rendered HTML depends on `useReducedMotion` (which the
   * server cannot know), so a reduced-motion browser hydrates without a
   * mismatch; the reduced-motion treatment applies from the first change.
   */
  const [touched, setTouched] = useState(false);
  const choose = (i: number) => {
    setActive(i);
    setTouched(true);
  };
  const current = items[active] ?? items[0]!;

  return (
    <section
      id={privateDining.id}
      aria-labelledby="private-dining-title"
      className="relative bg-stage text-cream"
    >
      <div className="mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) py-20 lg:py-32">
        {/* Heading and introduction */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <div data-header-clear="" className="lg:col-span-7">
            <p className="eyebrow text-persimmon">{privateDining.eyebrow}</p>
            <Heading
              id="private-dining-title"
              lines={privateDining.title}
              className="mt-5 text-[clamp(3.25rem,1.4rem+6.6vw,9.5rem)]"
            />
          </div>
          <p className="max-w-md text-base leading-relaxed text-cream/80 lg:col-span-4 lg:col-start-9 lg:pb-3 lg:text-lg">
            {privateDining.lede}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-6">
          {/* The photograph: its own column, never over the text. */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div
                data-reveal=""
                className="relative aspect-[4/3] overflow-hidden rounded-stage bg-smoke sm:aspect-[16/10] lg:aspect-[4/5] lg:max-h-[calc(100svh-9rem)] lg:w-full"
              >
                {items.map((item, i) => (
                  <motion.div
                    key={item.id}
                    aria-hidden="true"
                    className="absolute inset-0"
                    initial={false}
                    animate={{
                      opacity: i === active ? 1 : 0,
                      scale: i === active || (reduceMotion && touched) ? 1 : 1.04,
                    }}
                    // Reduced motion: a fade only; the one-time scale reset happens
                    // instantly, on frames that are hidden at that moment.
                    transition={{
                      duration: reduceMotion ? 0.15 : 0.7,
                      ease,
                      ...(reduceMotion ? { scale: { duration: 0 } } : {}),
                    }}
                  >
                    <Photo
                      image={item.image}
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      fill
                      alt=""
                    />
                  </motion.div>
                ))}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.6),transparent_38%)]"
                />
                <p className="absolute top-4 left-4 rounded-full bg-stage/60 px-3 py-1 text-xs text-cream/90 backdrop-blur-sm">
                  Illustrative photography
                </p>
                {/* Caption: which service the photograph stands for (desktop). */}
                <p
                  aria-hidden="true"
                  className="absolute inset-x-5 bottom-5 hidden items-baseline gap-3 lg:flex"
                >
                  <span className="font-display text-sm font-bold tracking-[0.16em] text-persimmon [font-stretch:75%] tabular-nums">
                    {String(active + 1).padStart(2, "0")}
                  </span>
                  <motion.span
                    key={current.id}
                    initial={touched && !reduceMotion ? { opacity: 0, y: 8 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease }}
                    className="text-sm font-medium text-cream"
                  >
                    {current.name}
                  </motion.span>
                </p>
              </div>
            </div>
          </div>

          {/* The services */}
          <div className="lg:col-span-6 lg:col-start-7">
            <ul
              aria-label="Private dining and bespoke experiences"
              className="border-t border-line-dark"
            >
              {items.map((item, i) => {
                const on = i === active;
                return (
                  <li key={item.id} data-reveal="" className="border-b border-line-dark">
                    <button
                      type="button"
                      data-cursor="Enquire"
                      onPointerEnter={(event) =>
                        event.pointerType === "mouse" ? choose(i) : undefined
                      }
                      onFocus={() => choose(i)}
                      onClick={() => requestEnquiry(item.enquiry)}
                      className="group relative isolate grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-x-4 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon lg:grid-cols-[3rem_minmax(0,1fr)_auto] lg:gap-x-5 lg:py-7 lg:focus-visible:outline-none"
                    >
                      {/* The keyboard focus ring (desktop): on every row, so it marks
                          the focused service even when the pointer has made
                          another row the active one. Same shape as the plate. */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-4 inset-y-1.5 hidden rounded-stage-sm group-focus-visible:shadow-[inset_0_0_0_2px_var(--aurel-persimmon)] lg:block"
                      />
                      {/* The active plate (desktop): slides between rows. */}
                      {on ? (
                        <motion.span
                          layoutId="private-dining-plate"
                          aria-hidden="true"
                          className="absolute -inset-x-4 inset-y-1.5 -z-10 hidden rounded-stage-sm bg-smoke shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] lg:block"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 38 }
                          }
                        />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pt-1.5 font-display text-sm font-bold tracking-[0.14em] [font-stretch:75%] tabular-nums transition-colors duration-500",
                          "text-persimmon",
                          !on && "lg:text-ash",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block font-display text-[clamp(1.6rem,1.1rem+1.6vw,2.75rem)] leading-[0.95] font-bold uppercase [font-stretch:75%] transition-colors duration-500",
                            on ? "text-cream" : "text-cream lg:text-cream/55",
                          )}
                        >
                          {item.name}
                        </span>
                        <span
                          className={cn(
                            "mt-2.5 block max-w-md text-sm leading-relaxed transition-colors duration-500 lg:text-base",
                            on ? "text-cream/80" : "text-ash",
                          )}
                        >
                          {item.text}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 flex size-10 items-center justify-center rounded-full transition-[background-color,color,transform,box-shadow] duration-500 ease-aurel lg:size-11",
                          on
                            ? "lg:-rotate-45 lg:bg-persimmon lg:text-stage"
                            : "lg:text-cream/60",
                          "shadow-[inset_0_0_0_1px_var(--aurel-line-dark)]",
                        )}
                      >
                        <Arrow />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-10 flex flex-col gap-6 rounded-stage bg-smoke/60 p-6 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] sm:flex-row sm:items-center sm:justify-between lg:mt-12 lg:p-8">
              <p className="max-w-sm text-base leading-relaxed text-cream/80">
                Every experience begins with a conversation. Choose the closest and tell
                us what you have in mind.
              </p>
              <Magnetic className="shrink-0">
                <button
                  type="button"
                  className="btn btn-signature"
                  onClick={() => requestEnquiry({ kind: "private-dining" })}
                >
                  <span>{privateDining.cta}</span>
                  <Arrow />
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

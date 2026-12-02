"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { pathways } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Photo } from "@/components/media/photo";
import { Arrow } from "@/components/ui/button-link";
import { requestEnquiry } from "@/lib/enquiry-intent";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Act V — ways to order, on warm linen. Desktop: six panels side by side;
 * the active one opens wide to show its photograph, who it is for, what you
 * can request and a pre-filled enquiry. Hover, focus or click opens a panel.
 * Mobile: the same six as an accordion.
 */
export function Pathways() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  return (
    <section
      id={pathways.id}
      aria-labelledby="pathways-title"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-linen px-(--aurel-gutter) py-20 text-ink lg:-mt-12 lg:rounded-t-[3rem] lg:py-28"
    >
      <div className="mx-auto max-w-(--aurel-max-width)">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="pathways-title"
            lines={pathways.title}
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <p className="max-w-xs text-base text-ink-soft">{pathways.intro}</p>
        </div>

        {/* Desktop: expanding panels */}
        <div className="mt-14 hidden h-[min(70svh,40rem)] gap-3 lg:flex">
          {pathways.items.map((item, i) => {
            const isActive = i === active;
            return (
              <div
                key={item.id}
                className={cn(
                  "relative overflow-hidden rounded-stage transition-[flex-grow] duration-700 ease-aurel",
                  isActive ? "grow-[5]" : "grow",
                )}
                style={{ flexBasis: 0 }}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActive(i)}
              >
                <Photo image={item.image} sizes="60vw" fill />
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 transition-colors duration-700",
                    isActive
                      ? "bg-[linear-gradient(to_top,rgb(18_14_12/0.92),rgb(18_14_12/0.3)_60%,transparent)]"
                      : "bg-stage/70",
                  )}
                />
                <button
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={`pathway-${item.id}`}
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="absolute inset-0 z-10 flex flex-col justify-between p-5 text-left text-cream"
                >
                  <span className="text-sm font-semibold text-persimmon">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {!isActive ? (
                    <span className="rotate-180 self-start font-display text-[1.75rem] leading-none font-bold whitespace-nowrap uppercase [font-stretch:75%] [writing-mode:vertical-rl]">
                      {item.short}
                    </span>
                  ) : null}
                </button>
                <AnimatePresence initial={false}>
                  {isActive ? (
                    <motion.div
                      id={`pathway-${item.id}`}
                      key="content"
                      className="absolute inset-x-0 bottom-0 z-20 p-6 text-cream xl:p-8"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { duration: 0.45, ease, delay: 0.15 }
                      }
                    >
                      <h3 className="max-w-lg text-[clamp(2rem,1.2rem+1.8vw,3.25rem)]">
                        {item.name}
                      </h3>
                      <p className="mt-3 max-w-md text-base text-cream/85">{item.for}</p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {item.requests.map((request) => (
                          <li
                            key={request}
                            className="rounded-full bg-cream/15 px-3 py-1.5 text-sm backdrop-blur"
                          >
                            {request}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="btn btn-signature mt-6"
                        onClick={() => requestEnquiry(item.intent)}
                      >
                        <span>Enquire about this</span>
                        <Arrow />
                      </button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Mobile and tablet: accordion */}
        <ul className="mt-10 space-y-3 lg:hidden">
          {pathways.items.map((item, i) => {
            const isActive = i === active;
            return (
              <li key={item.id} className="overflow-hidden rounded-stage bg-porcelain">
                <button
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={`pathway-m-${item.id}`}
                  onClick={() => setActive(isActive ? -1 : i)}
                  className="flex w-full items-center gap-4 p-4 text-left"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                    <Photo image={item.image} sizes="56px" fill />
                  </span>
                  <span className="flex-1 font-display text-xl leading-none font-bold uppercase [font-stretch:75%]">
                    {item.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "text-2xl transition-transform duration-300",
                      isActive && "rotate-45",
                    )}
                  >
                    +
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isActive ? (
                    <motion.div
                      id={`pathway-m-${item.id}`}
                      key="body"
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={
                        reduceMotion ? { duration: 0 } : { duration: 0.4, ease }
                      }
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-5">
                        <p className="text-base text-ink-soft">{item.for}</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {item.requests.map((request) => (
                            <li
                              key={request}
                              className="rounded-full bg-linen px-3 py-1.5 text-sm"
                            >
                              {request}
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className="btn btn-ink mt-5 w-full"
                          onClick={() => requestEnquiry(item.intent)}
                        >
                          <span>Enquire about this</span>
                          <Arrow />
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

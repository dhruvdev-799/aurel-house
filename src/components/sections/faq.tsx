"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { faq } from "@/content/home";
import { images, type ImageKey } from "@/content/images";
import { Heading } from "@/components/ui/heading";
import { ButtonLink } from "@/components/ui/button-link";
import { cn } from "@/lib/utils";

/**
 * FAQ — an editorial spread on linen.
 *
 * Left (sticky on desktop): the heading, an invitation to ask, and a
 * cloche-shaped photograph — the hero's motif — that changes to match the
 * question you open. Right: the questions as large, readable rows. Hovering
 * a row draws a persimmon rule and nudges the question; an open question
 * lifts onto a porcelain card and its answer unfolds smoothly.
 *
 * Native buttons with aria-expanded/aria-controls, so Tab, Enter and Space
 * work without extra handling. One answer open at a time; the first is open
 * by default. Answers always stay in the HTML (inert when closed) and in
 * FAQPage structured data for search.
 */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const [shown, setShown] = useState<ImageKey>(faq.items[0]?.image ?? faq.image);
  const [seen, setSeen] = useState<ImageKey[]>([shown]);
  const base = useId();

  const toggle = (i: number) => {
    const next = open === i ? null : i;
    setOpen(next);
    const image = next === null ? undefined : faq.items[next]?.image;
    if (image) {
      setShown(image);
      setSeen((list) => (list.includes(image) ? list : [...list, image]));
    }
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section
      id={faq.id}
      aria-labelledby="faq-title"
      className="relative z-10 -mt-8 overflow-clip rounded-t-[2rem] bg-linen text-ink lg:rounded-t-[3rem]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Tonal light across the linen, warm from the upper left. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_10%_0%,rgb(255_255_255/0.55),transparent_70%)]"
      />
      <div className="relative mx-auto grid max-w-(--aurel-max-width) gap-12 px-(--aurel-gutter) py-20 lg:grid-cols-12 lg:gap-6 lg:py-28">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <Heading
              id="faq-title"
              lines={faq.title}
              accentClassName="text-persimmon-deep"
              className="text-[clamp(3rem,1.6rem+5vw,7.5rem)]"
            />
            <div className="mt-8 flex items-end gap-6 lg:mt-10">
              {/* The cloche: follows the open question. */}
              <div
                aria-hidden="true"
                className="relative hidden aspect-[3/4] w-[46%] max-w-[17rem] shrink-0 overflow-hidden rounded-t-full rounded-b-[1.25rem] bg-porcelain shadow-[0_30px_60px_-30px_rgb(23_17_14/0.45)] sm:block"
              >
                {seen.map((key) => (
                  <div
                    key={key}
                    className={cn(
                      "absolute inset-0 transition-[opacity,transform] duration-700 ease-aurel motion-reduce:transition-none",
                      key === shown ? "scale-100 opacity-100" : "scale-105 opacity-0",
                    )}
                  >
                    <Image
                      src={images[key].src}
                      alt=""
                      fill
                      sizes="17rem"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <div className="max-w-xs">
                <p className="text-base leading-relaxed text-ink-soft">{faq.lede}</p>
                <ButtonLink href="#quote" variant="ink" className="mt-6">
                  Ask a question
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-2 lg:col-span-7 lg:col-start-6">
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            const panelId = `${base}-panel-${i}`;
            const buttonId = `${base}-button-${i}`;
            return (
              <li
                key={item.q}
                className={cn(
                  "rounded-[1.25rem] transition-[background-color,box-shadow] duration-500 ease-aurel",
                  isOpen
                    ? "bg-porcelain shadow-[0_24px_50px_-34px_rgb(23_17_14/0.5)]"
                    : "bg-transparent",
                )}
              >
                <h3 className="font-sans text-base leading-snug tracking-normal normal-case [font-stretch:100%]">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(i)}
                    className={cn(
                      "group relative flex w-full items-center justify-between gap-6 rounded-[1.25rem] px-5 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon-deep sm:px-7 lg:py-7",
                    )}
                  >
                    {/* Rule between closed rows; draws persimmon on hover. */}
                    {!isOpen ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-5 bottom-0 h-px bg-line-light sm:inset-x-7"
                      >
                        <span className="block h-full origin-left scale-x-0 bg-persimmon-deep transition-transform duration-700 ease-aurel group-hover:scale-x-100" />
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        "text-[clamp(1.125rem,0.95rem+0.75vw,1.6rem)] leading-snug font-semibold tracking-[-0.01em] transition-transform duration-500 ease-aurel",
                        !isOpen && "group-hover:translate-x-1.5",
                      )}
                    >
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 ease-aurel",
                        isOpen
                          ? "rotate-180 bg-persimmon-deep text-cream"
                          : "text-ink shadow-[inset_0_0_0_1px_var(--aurel-line-light)] group-hover:bg-ink group-hover:text-cream",
                      )}
                    >
                      <span className="absolute h-[1.5px] w-4 bg-current" />
                      <span
                        className={cn(
                          "absolute h-4 w-[1.5px] bg-current transition-transform duration-500 ease-aurel",
                          isOpen && "scale-y-0",
                        )}
                      />
                    </span>
                  </button>
                </h3>
                {/* Always in the HTML (crawlable); inert and collapsed when closed. */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  inert={!isOpen}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-600 ease-aurel motion-reduce:transition-none",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p
                      className={cn(
                        "max-w-2xl px-5 pr-16 pb-8 text-base leading-relaxed text-ink-soft transition-[opacity,transform] duration-500 ease-aurel sm:px-7 sm:pr-24 lg:text-lg",
                        isOpen
                          ? "translate-y-0 opacity-100 delay-150"
                          : "-translate-y-2 opacity-0",
                      )}
                    >
                      {item.a}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

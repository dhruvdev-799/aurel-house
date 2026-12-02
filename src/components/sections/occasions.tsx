"use client";

import { useState, type ReactNode } from "react";
import { occasions, type Occasion } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/button-link";
import { ImageCycle } from "@/components/media/image-cycle";
import { Magnetic } from "@/components/interactive/magnetic";
import { requestEnquiry } from "@/lib/enquiry-intent";
import { cn } from "@/lib/utils";

type Treatment = "overlay" | "stacked" | "panel" | "split";

/**
 * The editorial spread, per occasion: its treatment, its desktop placement
 * and the moment its images start to change (so no two frames change
 * together). Order here is the reading order.
 */
const spread: Record<
  string,
  { treatment: Treatment; place: string; offset: number; wipe?: boolean }
> = {
  weddings: {
    treatment: "overlay",
    place: "sm:col-span-2 lg:col-span-7 lg:h-[34rem]",
    offset: 0,
  },
  private: { treatment: "stacked", place: "lg:col-span-5 lg:h-[34rem]", offset: 1800 },
  "house-parties": {
    treatment: "panel",
    place: "lg:col-span-4 lg:h-[30rem]",
    offset: 900,
  },
  corporate: { treatment: "overlay", place: "lg:col-span-4 lg:h-[30rem]", offset: 2700 },
  festivals: { treatment: "overlay", place: "lg:col-span-4 lg:h-[30rem]", offset: 3600 },
  functions: {
    treatment: "overlay",
    place: "sm:col-span-2 lg:col-span-5 lg:h-[28rem]",
    offset: 1400,
  },
  bespoke: {
    treatment: "split",
    place: "sm:col-span-2 lg:col-span-7 lg:h-[28rem]",
    offset: 3100,
    wipe: true,
  },
};
const order = Object.keys(spread);

/** Pauses its image cycle while pointed at or focused inside. */
function usePause() {
  const [paused, setPaused] = useState(false);
  const on = () => setPaused(true);
  const off = () => setPaused(false);
  return {
    paused,
    handlers: { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off },
  };
}

/** The whole tile is clickable through its one real button (stretched). */
function Cta({ item, tone = "light" }: { item: Occasion; tone?: "light" | "dark" }) {
  return (
    <button
      type="button"
      onClick={() => requestEnquiry(item.enquiry)}
      className={cn(
        "link-draw mt-5 text-sm font-semibold after:absolute after:inset-0 after:content-[''] focus-visible:outline-none",
        tone === "dark" ? "text-ink" : "text-cream",
      )}
    >
      {item.cta} <Arrow />
    </button>
  );
}

function Name({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h3
      className={cn(
        "font-display text-[clamp(2rem,1.3rem+2vw,3.4rem)] leading-[0.9] font-bold uppercase [font-stretch:75%]",
        className,
      )}
    >
      {children}
    </h3>
  );
}

function Tile({ item, index }: { item: Occasion; index: number }) {
  const layout = spread[item.id] ?? spread.weddings!;
  const { paused, handlers } = usePause();
  const sizes = "(min-width: 1024px) 50vw, 100vw";

  const media = (
    <div className="absolute inset-0 transition-transform duration-1000 ease-aurel group-hover:scale-[1.03]">
      <ImageCycle
        set={item.images}
        sizes={sizes}
        offset={layout.offset}
        paused={paused}
        transition={layout.wipe ? "wipe" : "fade"}
      />
    </div>
  );

  const base = cn(
    "group relative isolate overflow-hidden rounded-stage focus-within:ring-2 focus-within:ring-persimmon focus-within:ring-offset-4 focus-within:ring-offset-stage",
    layout.place,
  );

  if (layout.treatment === "stacked") {
    return (
      <article
        data-reveal=""
        className={cn(base, "flex flex-col bg-smoke")}
        {...handlers}
      >
        <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:flex-1">
          {media}
        </div>
        <div className="p-6 lg:p-8">
          <Name>{item.name}</Name>
          <p className="mt-3 max-w-md text-base leading-relaxed text-ash">{item.text}</p>
          <Cta item={item} />
        </div>
      </article>
    );
  }

  if (layout.treatment === "panel") {
    return (
      <article
        data-reveal=""
        className={cn(base, "flex flex-col bg-persimmon-deep text-cream")}
        {...handlers}
      >
        <div className="p-6 lg:p-8">
          <Name>{item.name}</Name>
          <p className="mt-3 text-base leading-relaxed text-cream/85">{item.text}</p>
          <Cta item={item} />
        </div>
        <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:flex-1">
          {media}
        </div>
      </article>
    );
  }

  if (layout.treatment === "split") {
    return (
      <article
        data-reveal=""
        className={cn(base, "grid bg-porcelain text-ink sm:grid-cols-2")}
        {...handlers}
      >
        <div className="flex flex-col justify-end p-6 lg:p-10">
          <Name>{item.name}</Name>
          <p className="mt-3 max-w-sm text-base leading-relaxed text-ink-soft">
            {item.text}
          </p>
          <Cta item={item} tone="dark" />
        </div>
        <div className="relative aspect-[4/3] overflow-hidden sm:order-first sm:aspect-auto">
          {media}
        </div>
      </article>
    );
  }

  // overlay
  const large = index === 0;
  return (
    <article
      data-reveal=""
      className={cn(base, "min-h-[24rem] bg-smoke sm:min-h-[28rem] lg:min-h-0")}
      {...handlers}
    >
      {media}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] bg-[linear-gradient(to_top,rgb(18_14_12/0.92)_0%,rgb(18_14_12/0.5)_40%,transparent_70%)] transition-opacity duration-700 group-hover:opacity-90"
      />
      <div className="absolute inset-x-0 bottom-0 z-[4] p-6 lg:p-8">
        <Name className={large ? "text-[clamp(2.6rem,1.4rem+3.6vw,5.5rem)]" : undefined}>
          {item.name}
        </Name>
        <p className="mt-3 max-w-md text-base leading-relaxed text-cream/85">
          {item.text}
        </p>
        <Cta item={item} />
      </div>
    </article>
  );
}

/** Christmas leads the section with its own seasonal treatment. */
function Christmas() {
  const xmas = occasions.christmas;
  const { paused, handlers } = usePause();
  return (
    <article
      data-reveal=""
      className="relative isolate grid overflow-hidden rounded-[1.75rem] bg-[#2a1310] lg:grid-cols-12"
      {...handlers}
    >
      {/* Warm seasonal light, not decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-1/3 -left-1/4 size-[70%] rounded-full bg-[radial-gradient(circle,rgb(240_180_76/0.22),transparent_65%)]"
      />
      <div className="relative z-10 flex flex-col justify-between gap-10 p-7 sm:p-10 lg:col-span-6 lg:p-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-saffron px-3.5 py-1.5 text-xs font-semibold text-stage">
            <span aria-hidden="true">✦</span> In season
          </p>
          <Heading
            as="h3"
            lines={xmas.title}
            accentClassName="text-saffron"
            className="mt-6 text-[clamp(2.75rem,1.6rem+4.4vw,6.25rem)]"
          />
          <p className="mt-6 max-w-md text-base leading-relaxed text-cream/85">
            {xmas.text}
          </p>
        </div>
        <div>
          <ul className="grid gap-x-6 gap-y-2 border-t border-line-dark pt-6 text-sm text-cream/85 sm:grid-cols-2">
            {xmas.items.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-saffron" />
                {item}
              </li>
            ))}
          </ul>
          <Magnetic className="mt-8">
            <button
              type="button"
              className="btn btn-signature"
              onClick={() => requestEnquiry(xmas.enquiry)}
            >
              <span>{xmas.cta}</span>
              <Arrow />
            </button>
          </Magnetic>
        </div>
      </div>
      <div className="relative min-h-[22rem] sm:min-h-[26rem] lg:col-span-6 lg:min-h-[36rem]">
        <div className="absolute inset-0 overflow-hidden lg:inset-y-4 lg:right-4 lg:rounded-[1.25rem]">
          <ImageCycle
            set={xmas.images}
            sizes="(min-width: 1024px) 48vw, 100vw"
            interval={4800}
            transition="wipe"
            paused={paused}
          />
        </div>
      </div>
    </article>
  );
}

/**
 * Every occasion — the conversion section.
 *
 * Christmas first, as a seasonal feature. Then an editorial spread of the
 * other occasions, each in its own treatment (full-bleed, stacked, colour
 * panel, split) and each with its own image set, which changes slowly in a
 * loop — one frame at a time, never the layout. Every tile leads to the
 * enquiry form, pre-filled for that occasion.
 */
export function Occasions() {
  const all: Occasion[] = occasions.items;
  const items = order
    .map((id) => all.find((item) => item.id === id))
    .filter((item): item is Occasion => Boolean(item));

  return (
    <section
      id={occasions.id}
      aria-labelledby="occasions-title"
      className="relative bg-stage text-cream"
    >
      <div className="mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) py-20 lg:py-28">
        <div className="mb-12 flex flex-col gap-6 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="occasions-title"
            lines={occasions.title}
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <p className="max-w-md text-base leading-relaxed text-cream/85">
            {occasions.lede}
          </p>
        </div>

        <Christmas />

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-6 lg:grid-cols-12 lg:gap-6">
          {items.map((item, i) => (
            <Tile key={item.id} item={item} index={i} />
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-8 border-t border-line-dark pt-8 lg:mt-14 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-col gap-3 text-sm text-ash sm:flex-row sm:flex-wrap sm:gap-x-8">
            {occasions.promises.map((line) => (
              <li key={line} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-saffron"
                />
                {line}
              </li>
            ))}
          </ul>
          <Magnetic>
            <button
              type="button"
              className="btn btn-signature"
              onClick={() => requestEnquiry({ kind: "celebration" })}
            >
              <span>Request a quotation</span>
              <Arrow />
            </button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

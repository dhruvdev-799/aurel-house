"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { repertoire, type Act } from "@/content/home";
import { gsap, useGSAP } from "@/lib/gsap";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { Carousel } from "@/components/interactive/carousel";
import { ProductSheet } from "@/components/sections/repertoire/product-sheet";
import { cn } from "@/lib/utils";

type Variant = "tall" | "split" | "narrow" | "wide" | "signature";

/** Desktop composition per card, in order — no two neighbours share a shape. */
const variants: Variant[] = ["tall", "split", "narrow", "wide", "signature"];
const widths: Record<Variant, string> = {
  tall: "w-[30vw]",
  split: "w-[50vw]",
  narrow: "w-[26vw]",
  wide: "w-[40vw]",
  signature: "w-[50vw]",
};

function Plus() {
  return (
    <span className="flex size-11 items-center justify-center rounded-full bg-cream/15 text-cream backdrop-blur transition-colors duration-500 group-hover:bg-persimmon group-hover:text-stage">
      <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
        <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

function Name({ act, className }: { act: Act; className?: string }) {
  return (
    <span
      className={cn(
        "block font-display text-[clamp(2.25rem,1.4rem+2.6vw,4.25rem)] leading-[0.9] font-bold uppercase [font-stretch:75%]",
        className,
      )}
    >
      {act.name}
    </span>
  );
}

/** A desktop card. Every variant opens the product sheet. */
function Card({
  act,
  variant,
  onOpen,
}: {
  act: Act;
  variant: Variant;
  onOpen: () => void;
}) {
  const media = (
    <div className="frame absolute inset-0">
      <div data-panel-media="" className="absolute -inset-x-[8%] inset-y-0">
        <Photo image={act.image} sizes="(min-width: 1024px) 50vw, 90vw" fill />
      </div>
    </div>
  );

  if (variant === "split" || variant === "signature") {
    const signature = variant === "signature";
    return (
      <button
        type="button"
        onClick={onOpen}
        data-cursor="Open"
        aria-haspopup="dialog"
        className="zoom-on-hover group grid h-full w-full grid-cols-[1.2fr_1fr] overflow-hidden rounded-stage text-left"
      >
        <span className={cn("relative block", signature && "order-2")}>{media}</span>
        <span
          className={cn(
            "flex flex-col justify-between p-8",
            signature ? "order-1 bg-persimmon text-stage" : "bg-smoke text-cream",
          )}
        >
          <span className="self-end">
            <Plus />
          </span>
          <span>
            <Name act={act} />
            <span
              className={cn(
                "mt-4 block text-base leading-relaxed",
                signature ? "text-stage/85" : "text-ash",
              )}
            >
              {act.description}
            </span>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
              {act.cta} <Arrow />
            </span>
          </span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      data-cursor="Open"
      aria-haspopup="dialog"
      className="zoom-on-hover group relative block h-full w-full overflow-hidden rounded-stage text-left"
    >
      {media}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          variant === "narrow"
            ? "bg-[linear-gradient(to_bottom,rgb(18_14_12/0.85),transparent_55%)]"
            : "bg-[linear-gradient(to_top,rgb(18_14_12/0.9),transparent_55%)]",
        )}
      />
      <span className="absolute top-4 right-4">
        <Plus />
      </span>
      <span
        className={cn(
          "absolute inset-x-6 block",
          variant === "narrow" ? "top-6" : "bottom-6",
        )}
      >
        <Name act={act} />
        <span className="mt-2 block text-sm text-cream/85">{act.line}</span>
      </span>
    </button>
  );
}

/** Mobile slide: one card, image over a short description and an action. */
function Slide({ act, onOpen }: { act: Act; onOpen: () => void }) {
  return (
    <div className="px-(--aurel-gutter)">
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="group relative block aspect-[4/5] w-full overflow-hidden rounded-stage text-left"
      >
        <span className="frame absolute inset-0">
          <Photo image={act.image} sizes="100vw" fill />
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.92),transparent_60%)]"
        />
        <span className="absolute top-4 right-4">
          <Plus />
        </span>
        <span className="absolute inset-x-5 bottom-5 block">
          <Name act={act} className="text-[2.5rem]" />
          <span className="mt-2 block text-sm text-cream/85">{act.line}</span>
        </span>
      </button>
    </div>
  );
}

/**
 * The repertoire — five disciplines.
 *
 * Desktop (≥1024px, motion allowed): the section pins and vertical scroll
 * carries the track sideways, 1:1 with the scrollbar; photographs drift
 * slightly against the track and a progress rule shows how far along you are.
 * Desktop with reduced motion: a plain horizontally scrollable row.
 * Mobile: a one-card carousel (auto-advances every 4 s, pausable, swipeable).
 * Every card opens its product sheet, which leads to a pre-filled enquiry.
 */
export function Repertoire() {
  const scope = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);

  useGSAP(
    () => {
      const root = scope.current;
      const track = root?.querySelector<HTMLElement>("[data-track]");
      const bar = root?.querySelector<HTMLElement>("[data-track-bar]");
      if (!root || !track) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track, { x: () => -distance() }, 0);
        if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0);
        root.querySelectorAll<HTMLElement>("[data-panel-media]").forEach((media) => {
          tl.fromTo(media, { xPercent: -6 }, { xPercent: 6 }, 0);
        });
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      id={repertoire.id}
      aria-labelledby="repertoire-title"
      className="relative overflow-hidden bg-stage text-cream lg:flex lg:h-svh lg:flex-col lg:justify-center"
    >
      <div className="mx-auto w-full max-w-(--aurel-max-width) px-(--aurel-gutter) pt-20 lg:pt-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="repertoire-title"
            lines={repertoire.title}
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <div className="max-w-sm">
            <p className="text-base leading-relaxed text-ash">{repertoire.intro}</p>
            <div className="mt-5 hidden items-center gap-4 lg:motion-safe:flex">
              <div className="h-px flex-1 bg-line-dark">
                <div
                  data-track-bar=""
                  className="h-px origin-left scale-x-0 bg-persimmon"
                />
              </div>
              <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-ash uppercase">
                Scroll <Arrow />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop track */}
      <div className="mt-12 hidden [scrollbar-width:none] overflow-x-auto lg:block lg:motion-safe:overflow-visible [&::-webkit-scrollbar]:hidden">
        <ul
          data-track=""
          className="flex h-[58svh] max-h-[40rem] min-h-[26rem] w-max gap-6 px-(--aurel-gutter)"
        >
          {repertoire.acts.map((act, i) => {
            const variant = variants[i % variants.length]!;
            return (
              <li key={act.id} className={cn("h-full shrink-0", widths[variant])}>
                <Card act={act} variant={variant} onOpen={() => setOpen(i)} />
              </li>
            );
          })}
          <li className="flex h-full w-[24vw] shrink-0 flex-col justify-end rounded-stage p-8 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)]">
            <p className="font-display text-4xl leading-[0.92] font-bold uppercase [font-stretch:75%]">
              Something <span className="accent text-persimmon">else</span> in mind?
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ash">
              Most orders are made to a brief. Tell us what you are planning.
            </p>
            <Link href="#quote" className="btn btn-signature mt-6 self-start">
              <span>Request a quotation</span>
            </Link>
          </li>
        </ul>
      </div>

      {/* Mobile carousel */}
      <div className="mt-10 pb-16 lg:hidden">
        <Carousel
          label="The repertoire"
          interval={4000}
          slides={repertoire.acts.map((act, i) => (
            <Slide key={act.id} act={act} onOpen={() => setOpen(i)} />
          ))}
          className="[&>div:last-child]:px-(--aurel-gutter)"
        />
      </div>

      <ProductSheet index={open} onClose={close} onNavigate={setOpen} />
    </section>
  );
}

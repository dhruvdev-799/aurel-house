"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { repertoire, type Act } from "@/content/home";
import { gsap, useGSAP, type ScrollTrigger } from "@/lib/gsap";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { ProductSheet } from "@/components/sections/repertoire/product-sheet";
import { cn } from "@/lib/utils";

/** Gap between cards: Tailwind gap-4 (1rem) below lg, gap-6 (1.5rem) from lg. */
const trackStyle = {
  // Full cards plus a measured preview of the next: 2 + 0.4 on small
  // laptops (1024–1279px, where three would wrap names and lines unevenly),
  // 3 + 0.3 from xl. `--card-gaps` is the number of whole gaps in view.
  "--card-w":
    "calc((min(100vw, var(--aurel-max-width)) - 2 * var(--aurel-gutter) - var(--card-gaps) * 1.5rem) / var(--cards))",
  // The first card lines up with the heading on very wide screens.
  "--track-inset":
    "max(var(--aurel-gutter), calc((100vw - var(--aurel-max-width)) / 2 + var(--aurel-gutter)))",
} as CSSProperties;

function Plus() {
  return (
    <span className="flex size-10 items-center justify-center rounded-full bg-stage/55 text-cream backdrop-blur transition-colors duration-500 group-hover:bg-persimmon group-hover:text-stage">
      <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
        <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

/**
 * The collection card — one composition for every discipline: a 4:3
 * photograph with its index and an open control, then the line, the name,
 * the description and the action, always in the same places. Opens the
 * discipline's sheet (which leads to a pre-filled enquiry).
 */
function Card({
  act,
  index,
  total,
  onOpen,
}: {
  act: Act;
  index: number;
  total: number;
  /** Receives the card, so focus can return to it when the sheet closes. */
  onOpen: (trigger: HTMLElement) => void;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={(event) => onOpen(event.currentTarget)}
      data-cursor="Open"
      aria-haspopup="dialog"
      whileHover={reduceMotion ? undefined : { y: -6 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="zoom-on-hover group flex h-full w-full flex-col overflow-hidden rounded-stage bg-smoke text-left shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] transition-shadow duration-500 hover:shadow-[inset_0_0_0_1px_rgb(228_87_46/0.55),0_24px_50px_-24px_rgb(0_0_0/0.8)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-persimmon"
    >
      <span className="frame relative block aspect-[4/3] w-full shrink-0 lg:short:aspect-[16/10]">
        <span
          data-panel-media=""
          className="absolute inset-y-0 -right-[6%] -left-[6%] block"
        >
          <Photo
            image={act.image}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 82vw"
            fill
          />
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(18_14_12/0.45),transparent_35%)]"
        />
        <span
          aria-hidden="true"
          className="absolute top-3.5 left-4 font-display text-sm font-bold tracking-[0.14em] text-cream [font-stretch:75%] tabular-nums"
        >
          {String(index + 1).padStart(2, "0")}
          <span className="text-cream/55"> / {String(total).padStart(2, "0")}</span>
        </span>
        <span aria-hidden="true" className="absolute top-2.5 right-2.5">
          <Plus />
        </span>
      </span>

      <span className="flex flex-1 flex-col p-5 sm:p-6 lg:short:py-5">
        <span className="text-xs font-semibold tracking-[0.14em] text-persimmon uppercase">
          {act.line}
        </span>
        <span className="mt-2.5 block font-display text-[clamp(1.9rem,1.4rem+1.3vw,2.9rem)] leading-[0.9] font-bold uppercase [font-stretch:75%]">
          {act.name}
        </span>
        <span className="mt-3 block text-sm leading-relaxed text-ash">
          {act.description}
        </span>
        <span className="mt-auto flex items-center justify-between gap-4 pt-5 text-sm font-semibold text-cream">
          <span>{act.cta}</span>
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] transition-[background-color,color,transform] duration-500 ease-aurel group-hover:translate-x-1 group-hover:bg-persimmon group-hover:text-stage"
          >
            <Arrow />
          </span>
        </span>
      </span>
    </motion.button>
  );
}

function StepButton({
  direction,
  disabled,
  onClick,
}: {
  direction: -1 | 1;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction < 0 ? "Previous disciplines" : "Next disciplines"}
      className="flex size-11 items-center justify-center rounded-full text-cream shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] transition-[background-color,color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon enabled:hover:bg-persimmon enabled:hover:text-stage disabled:opacity-35"
    >
      <span className={cn("flex", direction < 0 && "rotate-180")}>
        <Arrow />
      </span>
    </button>
  );
}

/**
 * The culinary collection — seven disciplines from one kitchen, as one row
 * of identical cards.
 *
 * Desktop (≥1024px, motion allowed): the section pins and vertical scroll
 * carries the row sideways, 1:1 with the scrollbar, about three cards in
 * view (two below 1280px) with a measured preview of the next; photographs drift slightly
 * inside their frames (GSAP + ScrollTrigger, reverted on unmount).
 * Everywhere else (phones, tablets, reduced motion): the same row scrolls
 * natively with snap points, so touch and trackpads just work.
 * In both modes a progress rule and previous/next buttons show where you
 * are and move one card at a time. Cards enter in a stagger (ScrollFX).
 */
export function Repertoire() {
  const scope = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  /** The card that opened the sheet: focus returns to it on close. */
  const opener = useRef<HTMLElement | null>(null);
  const close = useCallback(() => {
    setOpen(null);
    const trigger = opener.current;
    opener.current = null;
    // After the sheet has let go of focus; no scroll, so a pinned row stays put.
    if (trigger) requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
  }, []);

  /** The single writer for the progress rule and the button states. */
  const paint = useCallback((progress: number) => {
    const p = Math.min(1, Math.max(0, progress));
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    const start = p < 0.01;
    const end = p > 0.99;
    setEdges((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end },
    );
  }, []);

  useGSAP(
    () => {
      const root = scope.current;
      const track = root?.querySelector<HTMLElement>("[data-track]");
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
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => paint(self.progress),
          },
        });
        tl.to(track, { x: () => -distance() }, 0);
        root.querySelectorAll<HTMLElement>("[data-panel-media]").forEach((media) => {
          tl.fromTo(media, { xPercent: -4 }, { xPercent: 4 }, 0);
        });
        pin.current = tl.scrollTrigger ?? null;
        return () => {
          pin.current = null;
        };
      });
    },
    { scope },
  );

  // Native mode: the row's own scroll position drives the same progress.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      if (pin.current) return;
      const max = el.scrollWidth - el.clientWidth;
      paint(max > 0 ? el.scrollLeft / max : 0);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [paint]);

  /** Move one card: by page scroll while pinned, by the row's scroll otherwise. */
  const step = (direction: -1 | 1) => {
    const track = scroller.current?.querySelector<HTMLElement>("[data-track]");
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = direction * (first.offsetWidth + gap);
    const behavior = reduceMotion ? "auto" : "smooth";
    const st = pin.current;
    if (st) {
      const top = Math.min(st.end, Math.max(st.start, window.scrollY + distance));
      window.scrollTo({ top, behavior });
    } else {
      scroller.current?.scrollBy({ left: distance, behavior });
    }
  };

  const total = repertoire.acts.length;

  return (
    // A stable wrapper React owns: GSAP's pin wraps the section in a
    // .pin-spacer, and React must never insert siblings against the moved node.
    <div>
      <section
        ref={scope}
        id={repertoire.id}
        aria-labelledby="repertoire-title"
        className="relative overflow-hidden bg-stage pb-16 text-cream lg:flex lg:h-svh lg:flex-col lg:justify-center lg:pb-0"
      >
        <div className="mx-auto w-full max-w-(--aurel-max-width) px-(--aurel-gutter) pt-20 lg:pt-24 lg:short:pt-20">
          <div
            data-header-clear=""
            className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          >
            <Heading
              id="repertoire-title"
              lines={repertoire.title}
              className="text-[clamp(3rem,1.4rem+6vw,8rem)] lg:short:text-[clamp(3rem,1rem+4.6vw,6rem)]"
            />
            <div className="w-full max-w-sm">
              <p className="text-base leading-relaxed text-ash">{repertoire.intro}</p>
              <div className="mt-5 flex items-center gap-4">
                <div className="h-px flex-1 bg-line-dark" aria-hidden="true">
                  <div
                    ref={bar}
                    className="h-px origin-left bg-persimmon"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>
                <span className="hidden text-xs font-semibold tracking-[0.14em] text-ash uppercase lg:motion-safe:inline">
                  Scroll
                </span>
                <div className="flex gap-2">
                  <StepButton
                    direction={-1}
                    disabled={edges.start}
                    onClick={() => step(-1)}
                  />
                  <StepButton
                    direction={1}
                    disabled={edges.end}
                    onClick={() => step(1)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The row: native scroll with snap, or (desktop, motion) a pinned track. */}
        <div
          ref={scroller}
          className="mt-10 snap-x snap-mandatory scroll-px-(--track-inset) [scrollbar-width:none] overflow-x-auto [--card-gaps:2] [--cards:2.4] lg:mt-12 lg:motion-safe:snap-none lg:motion-safe:overflow-visible xl:[--card-gaps:3] xl:[--cards:3.3] lg:short:mt-8 [&::-webkit-scrollbar]:hidden"
          style={trackStyle}
        >
          <ul
            data-track=""
            aria-label="The culinary collection"
            className="flex w-max items-stretch gap-4 px-(--track-inset) pb-2 lg:gap-6"
          >
            {repertoire.acts.map((act, i) => (
              <li
                key={act.id}
                data-reveal=""
                className="w-[82vw] max-w-[24rem] shrink-0 snap-start sm:w-[46vw] lg:w-(--card-w) lg:max-w-none"
              >
                <Card
                  act={act}
                  index={i}
                  total={total}
                  onOpen={(trigger) => {
                    opener.current = trigger;
                    setOpen(i);
                  }}
                />
              </li>
            ))}
            <li
              data-reveal=""
              className="flex w-[82vw] max-w-[24rem] shrink-0 snap-start flex-col justify-end rounded-stage p-6 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] sm:w-[46vw] lg:w-(--card-w) lg:max-w-none lg:p-8"
            >
              <p className="font-display text-[clamp(2rem,1.5rem+1.4vw,3rem)] leading-[0.92] font-bold uppercase [font-stretch:75%]">
                Something <span className="accent text-persimmon">else</span> in mind?
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ash">
                Most menus and orders are made to a brief. Tell us what you are planning.
              </p>
              <Link href="#enquire" className="btn btn-signature mt-6 self-start">
                <span>Plan your experience</span>
              </Link>
            </li>
          </ul>
        </div>

        <ProductSheet index={open} onClose={close} onNavigate={setOpen} />
      </section>
    </div>
  );
}

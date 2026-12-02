"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gallery, type GalleryItem } from "@/content/home";
import { images, videos } from "@/content/images";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { InViewVideo } from "@/components/media/inview-video";
import { cn } from "@/lib/utils";

/**
 * Editorial placement. Desktop: a 12-column grid where every column ends on
 * the same row. Mobile: two columns, portrait videos two rows tall.
 */
const placement = [
  "row-span-2 lg:col-[1/5] lg:row-[1/4]",
  "lg:col-[5/10] lg:row-[1/3]",
  "row-span-2 lg:col-[10/13] lg:row-[1/4]",
  "col-span-2 lg:col-[5/10] lg:row-[3/5]",
  "row-span-2 lg:col-[1/5] lg:row-[4/7]",
  "lg:col-[10/13] lg:row-[4/6]",
  "lg:col-[5/10] lg:row-[5/7]",
  "lg:col-[10/13] lg:row-[6/7]",
];

/** Each frame opens its own way, so the wall never reveals in lockstep. */
const masks = {
  up: "inset(100% 0% 0% 0% round 1rem)",
  down: "inset(0% 0% 100% 0% round 1rem)",
  left: "inset(0% 100% 0% 0% round 1rem)",
  right: "inset(0% 0% 0% 100% round 1rem)",
  iris: "inset(32% 32% 32% 32% round 1rem)",
} as const;
const reveals: (keyof typeof masks)[] = [
  "up",
  "right",
  "iris",
  "left",
  "down",
  "iris",
  "up",
  "right",
];

const noopSubscribe = () => () => {};

function label(item: GalleryItem) {
  return item.kind === "image" ? images[item.image].alt : videos[item.video].label;
}

/**
 * Accessible lightbox for images and videos: Esc closes, ← → and swipe move,
 * Tab stays inside, focus returns to the frame that opened it.
 */
function Lightbox({
  items,
  index,
  opener,
  onClose,
  onNavigate,
}: {
  items: GalleryItem[];
  index: number | null;
  opener: RefObject<HTMLElement | null>;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<number | null>(null);
  const item = index === null ? undefined : items[index];
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const step = useCallback(
    (by: number) => {
      if (index === null) return;
      onNavigate((index + by + items.length) % items.length);
    },
    [index, items.length, onNavigate],
  );

  const isOpen = index !== null;

  // Open/close only: lock the page, move focus in, and give it back on close
  // to the frame that opened the lightbox (even where clicks do not focus).
  useEffect(() => {
    if (!isOpen) return;
    const returnTo = opener.current;
    document.documentElement.classList.add("scroll-locked");
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);
    return () => {
      document.documentElement.classList.remove("scroll-locked");
      window.clearTimeout(timer);
      returnTo?.focus({ preventScroll: true });
    };
  }, [isOpen, opener]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>("button, video[controls]"),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose, step]);

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") swipe.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = event.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
  };

  if (!mounted) return null;

  const control =
    "flex size-12 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] transition-colors duration-300 hover:bg-cream hover:text-stage focus-visible:bg-cream focus-visible:text-stage";

  return createPortal(
    <AnimatePresence>
      {item && index !== null ? (
        <motion.div
          key="lightbox"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={label(item)}
          className="fixed inset-0 z-[70] flex flex-col bg-stage/95 text-cream backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.35 }}
        >
          <div className="flex items-center justify-between gap-2 px-(--aurel-gutter) py-4">
            <p className="text-sm text-ash" aria-live="polite">
              {index + 1} of {items.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous"
                className={control}
                onClick={() => step(-1)}
              >
                <Arrow className="rotate-180" />
              </button>
              <button
                type="button"
                aria-label="Next"
                className={control}
                onClick={() => step(1)}
              >
                <Arrow />
              </button>
              <button
                ref={closeRef}
                type="button"
                className="ml-2 min-h-12 rounded-full bg-cream px-5 text-sm font-semibold text-stage"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
          <div
            className="relative flex-1 touch-pan-y"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={index}
                className="absolute inset-4 flex items-center justify-center sm:inset-8"
                initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduceMotion ? 1 : 1.02 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.45,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {item.kind === "image" ? (
                  <Image
                    src={images[item.image].src}
                    alt={images[item.image].alt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                ) : (
                  <video
                    className="max-h-full max-w-full rounded-xl"
                    poster={videos[item.video].poster}
                    controls
                    muted
                    loop
                    playsInline
                    autoPlay={!reduceMotion}
                    aria-label={videos[item.video].label}
                  >
                    <source src={videos[item.video].webm} type="video/webm" />
                    <source src={videos[item.video].mp4} type="video/mp4" />
                  </video>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

/**
 * Gallery — photography and video on the dark stage.
 *
 * As the section arrives, a wide lead frame zooms open from a narrow window
 * to the full measure (scrubbed with the scroll, never pinned). Below it the
 * wall arrives in staggered batches: each frame starts slightly small,
 * closed and out of focus, then opens its own way (up, from the side, an
 * iris) while the photograph zooms back from a closer crop and sharpens.
 * Inline styles are cleared afterwards, so the images end fully sharp. Videos play muted, looped and inline only while they are the most
 * visible clip on screen. Every frame opens in the lightbox.
 *
 * Motion only with no reduced-motion preference; without JavaScript every
 * frame is simply visible.
 */
export function Gallery() {
  const scope = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const opener = useRef<HTMLElement | null>(null);
  const openFrom = (event: MouseEvent<HTMLElement>) => {
    opener.current = event.currentTarget;
    setOpen(Number(event.currentTarget.dataset.index));
  };
  const items = gallery.items as GalleryItem[];
  const all: GalleryItem[] = [{ kind: "image", image: gallery.lead }, ...items];

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lead = root.querySelector<HTMLElement>("[data-g-lead]");
        const leadMedia = root.querySelector<HTMLElement>("[data-g-lead-media]");
        if (lead && leadMedia) {
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: lead,
                start: "top 92%",
                end: "center 50%",
                scrub: 0.7,
              },
            })
            .fromTo(
              lead,
              { clipPath: "inset(14% 28% 14% 28% round 28px)" },
              { clipPath: "inset(0% 0% 0% 0% round 20px)", ease: "power2.out" },
              0,
            )
            .fromTo(leadMedia, { scale: 1.4 }, { scale: 1, ease: "power2.out" }, 0);
        }

        // The wall: each frame starts small, closed and out of focus, then
        // opens its own way while the photograph zooms back and sharpens.
        // Plays once per frame, in batches, so a row arrives as a sequence.
        const frames = Array.from(
          root.querySelectorAll<HTMLElement>("[data-g-frame]"),
        ).filter((frame) => frame.getClientRects().length > 0);
        frames.forEach((frame, i) => {
          const mask = frame.querySelector("[data-g-mask]");
          const inner = frame.querySelector("[data-g-media]");
          gsap.set(frame, { scale: 0.9, autoAlpha: 0 });
          gsap.set(mask, { clipPath: masks[reveals[i % reveals.length] ?? "up"] });
          gsap.set(inner, {
            scale: i % 2 ? 1.28 : 1.4,
            filter: "blur(14px) brightness(0.55) saturate(0.7)",
          });
        });
        ScrollTrigger.batch(frames, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => {
            const els = batch as HTMLElement[];
            const q = (sel: string) => els.map((el) => el.querySelector(sel));
            const timing = { duration: 1.25, ease: "expo.out", stagger: 0.11 };
            gsap.to(els, { scale: 1, autoAlpha: 1, ...timing, clearProps: "transform" });
            gsap.to(q("[data-g-mask]"), {
              clipPath: "inset(0% 0% 0% 0% round 1rem)",
              ...timing,
              clearProps: "clipPath",
            });
            gsap.to(q("[data-g-media]"), {
              scale: 1,
              filter: "blur(0px) brightness(1) saturate(1)",
              ...timing,
              duration: 1.5,
              clearProps: "transform,filter",
            });
          },
        });
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      id={gallery.id}
      aria-labelledby="gallery-title"
      className="relative bg-stage text-cream"
    >
      <div className="mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) py-20 lg:py-28">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="gallery-title"
            lines={gallery.title}
            className="text-[clamp(3rem,1.2rem+7vw,9.5rem)]"
          />
          <p className="max-w-xs text-base leading-relaxed text-ash">{gallery.lede}</p>
        </div>

        {/* Lead frame: zooms open as the section arrives. */}
        <button
          type="button"
          data-cursor="View"
          aria-label={`Open: ${images[gallery.lead].alt}`}
          aria-haspopup="dialog"
          data-index={0}
          onClick={openFrom}
          className="group mt-12 block w-full rounded-stage text-left lg:mt-16"
        >
          <span
            data-g-lead=""
            className="relative block h-[58svh] max-h-[44rem] min-h-[20rem] overflow-hidden rounded-stage"
          >
            <span data-g-lead-media="" className="absolute inset-0 block">
              <span className="absolute inset-0 block transition-transform duration-1000 ease-aurel group-hover:scale-[1.03]">
                <Photo
                  image={gallery.lead}
                  sizes="(min-width: 1600px) 1600px, 100vw"
                  fill
                />
              </span>
            </span>
          </span>
        </button>

        <ul className="mt-3 grid grid-flow-row-dense auto-rows-[clamp(8.5rem,34vw,13rem)] grid-cols-2 gap-3 sm:mt-4 sm:gap-4 lg:mt-5 lg:grid-flow-row lg:auto-rows-[clamp(8rem,10.5vw,11.5rem)] lg:grid-cols-12 lg:gap-5">
          {items.map((item, i) => (
            <li
              key={i}
              data-g-frame=""
              className={cn("relative", placement[i % placement.length])}
            >
              <button
                type="button"
                data-cursor={item.kind === "video" ? "Play" : "View"}
                aria-label={`Open: ${label(item)}`}
                aria-haspopup="dialog"
                data-index={i + 1}
                onClick={openFrom}
                className="group relative block h-full w-full rounded-stage-sm text-left lg:rounded-stage"
              >
                <span
                  data-g-mask=""
                  className="absolute inset-0 block overflow-hidden rounded-stage-sm lg:rounded-stage"
                >
                  <span data-g-media="" className="absolute inset-0 block">
                    <span className="absolute inset-0 block transition-transform duration-1000 ease-aurel group-hover:scale-[1.04]">
                      {item.kind === "image" ? (
                        <Photo
                          image={item.image}
                          sizes="(min-width: 1024px) 40vw, 50vw"
                          fill
                        />
                      ) : (
                        <span className="frame absolute inset-0 block">
                          <InViewVideo video={item.video} />
                        </span>
                      )}
                    </span>
                  </span>
                  {item.kind === "video" ? (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-stage/70 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                      <svg viewBox="0 0 10 12" className="h-2.5 w-2" aria-hidden="true">
                        <path d="M0 0l10 6-10 6z" fill="currentColor" />
                      </svg>
                      Video
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Lightbox
        items={all}
        index={open}
        opener={opener}
        onClose={close}
        onNavigate={setOpen}
      />
    </section>
  );
}

"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Arrow } from "@/components/ui/button-link";
import { cn } from "@/lib/utils";

type CarouselProps = {
  label: string;
  slides: ReactNode[];
  /** Auto-advance interval in ms; 0 disables autoplay. */
  interval?: number;
  /** Colour scheme for the controls. */
  tone?: "dark" | "light";
  className?: string;
  slideClassName?: string;
};

const RESUME_AFTER = 7000;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/**
 * Reduced-motion preference that hydrates safely: the server and the first
 * client render both read `false`, then the real preference applies. (Framer's
 * hook reads null on the server and true on the client, which made the
 * markup differ during hydration.)
 */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

/**
 * Accessible one-slide-at-a-time carousel built on native scroll-snap, so
 * swiping always works and nothing overflows.
 *
 *  - Prev/next buttons and position dots drive it programmatically.
 *  - Autoplay advances every `interval` ms only while the carousel is on
 *    screen, never under reduced motion, and pauses on touch, pointer
 *    hover or keyboard focus, resuming after a short idle period.
 */
export function Carousel({
  label,
  slides,
  interval = 4000,
  tone = "dark",
  className,
  slideClassName,
}: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const resumeTimer = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const count = slides.length;

  const goTo = useCallback(
    (target: number) => {
      const el = track.current;
      if (!el) return;
      const step =
        (el.firstElementChild as HTMLElement | null)?.offsetWidth || el.clientWidth;
      const perView = Math.max(1, Math.round(el.clientWidth / step));
      const last = Math.max(0, count - perView);
      // Past the end wraps to the start; a dot beyond the last full view clamps to it.
      const next = target < 0 ? last : target === last + 1 ? 0 : Math.min(target, last);
      el.scrollTo({ left: next * step, behavior: reduceMotion ? "auto" : "smooth" });
    },
    [count, reduceMotion],
  );

  const pause = useCallback(() => {
    setPaused(true);
    window.clearTimeout(resumeTimer.current);
  }, []);
  const resumeLater = useCallback(() => {
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), RESUME_AFTER);
  }, []);

  // Track position from the scroll offset (works for swipe and buttons alike).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setIndex(
          Math.round(
            el.scrollLeft /
              Math.max(
                1,
                (el.firstElementChild as HTMLElement | null)?.offsetWidth ||
                  el.clientWidth,
              ),
          ),
        ),
      );
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Only run while on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      {
        threshold: 0.5,
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!interval || reduceMotion || paused || !visible || count < 2) return;
    const timer = window.setInterval(() => goTo(index + 1), interval);
    return () => window.clearInterval(timer);
  }, [interval, reduceMotion, paused, visible, count, index, goTo]);

  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  const controlBase =
    tone === "dark"
      ? "shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] text-cream hover:bg-cream hover:text-stage"
      : "shadow-[inset_0_0_0_1px_var(--aurel-line-light)] text-ink hover:bg-ink hover:text-cream";

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={className}
      onPointerEnter={(event) => event.pointerType === "mouse" && pause()}
      onPointerLeave={(event) => event.pointerType === "mouse" && resumeLater()}
      onPointerDown={() => {
        pause();
        resumeLater();
      }}
      onFocusCapture={pause}
      onBlurCapture={resumeLater}
    >
      <div
        ref={track}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
        aria-live={paused || reduceMotion ? "polite" : "off"}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className={cn("w-full shrink-0 snap-start", slideClassName)}
          >
            {slide}
          </div>
        ))}
      </div>

      {count > 1 ? (
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex items-center" role="group" aria-label="Choose slide">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
                className="flex h-11 min-w-6 items-center justify-center px-1"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-500 ease-aurel",
                    i === index
                      ? "w-7 bg-persimmon"
                      : tone === "dark"
                        ? "w-2.5 bg-cream/30"
                        : "w-2.5 bg-ink/25",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => goTo(index - 1)}
              className={cn(
                "flex size-12 items-center justify-center rounded-full transition-colors active:scale-95",
                controlBase,
              )}
            >
              <Arrow className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => goTo(index + 1)}
              className="flex size-12 items-center justify-center rounded-full bg-persimmon text-stage transition-colors hover:bg-cream active:scale-95"
            >
              <Arrow />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

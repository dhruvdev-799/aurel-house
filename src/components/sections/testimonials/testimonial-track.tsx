"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Arrow } from "@/components/ui/button-link";

/**
 * Drift speed in pixels per second — 1.5× the previous 34 px/s, tuned in the
 * browser: brisk enough to feel alive, slow enough to read a card in passing.
 */
const SPEED = 52;

/**
 * The review marquee, right to left.
 *
 * Motion allowed (every width): one row holding the cards twice, moved by a
 * single linear GSAP tween over exactly half its width (`x: 0 → -half`), so
 * the loop point is seamless and the speed constant. Spacing is a margin on
 * every card, so both halves are identical. If there are few reviews the set
 * is repeated just enough to fill a wide screen. Every copy after the first
 * is hidden from assistive technology and the tab order.
 *
 *  - Pointing at it, or focusing it, eases the drift to a stop and back.
 *  - Dragging (touch or mouse) moves it by hand; it resumes on release.
 *    Vertical page scrolling is untouched (`touch-action: pan-y`).
 *  - With focus, ← and → step one card.
 *
 * Reduced motion: no movement. A swipeable row with snap points and small
 * previous/next controls.
 */
export function TestimonialTrack({
  cards,
  label,
}: {
  cards: ReactNode[];
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const loopRef = useRef<gsap.core.Tween | null>(null);
  const stepRef = useRef(0);
  const repeat = Math.max(1, Math.ceil(6 / Math.max(1, cards.length)));
  const half = Array.from({ length: repeat }, () => cards).flat();

  useGSAP(
    () => {
      const el = root.current;
      const view = viewport.current;
      const track = el?.querySelector<HTMLElement>("[data-track]");
      if (!el || !view || !track) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entrance: the row rises in once. The viewport moves, never the
        // track (GSAP owns its transform) or the cards (CSS owns their hover).
        gsap.from(view, {
          y: 40,
          autoAlpha: 0,
          duration: 1.1,
          ease: "expo.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });

        let loop: gsap.core.Tween | null = null;
        const build = () => {
          const span = track.scrollWidth / 2;
          const first = track.querySelector<HTMLElement>("li");
          stepRef.current = first
            ? first.offsetWidth + parseFloat(getComputedStyle(first).marginRight)
            : 400;
          const progress = loop ? (loop.totalTime() / loop.duration()) % 1 : 0;
          loop?.kill();
          loop = gsap.fromTo(
            track,
            { x: 0 },
            { x: -span, duration: span / SPEED, ease: "none", repeat: -1 },
          );
          // Start far into the repeats, so stepping or dragging backwards never runs out.
          loop.totalTime(loop.duration() * (50 + progress));
          loopRef.current = loop;
        };
        build();

        const ease = (to: number) =>
          loop &&
          gsap.to(loop, {
            timeScale: to,
            duration: 0.6,
            ease: "power2.out",
            overwrite: true,
          });
        let dragging = false;
        const resumeIfFree = () => {
          if (
            !dragging &&
            !view.matches(":hover") &&
            !view.contains(document.activeElement)
          )
            ease(1);
        };

        // Drag: content follows the pointer; a drag to the left moves time forward.
        let startX = 0;
        let startTime = 0;
        const down = (event: PointerEvent) => {
          if (!loop || event.button !== 0) return;
          dragging = true;
          startX = event.clientX;
          startTime = loop.totalTime();
          gsap.killTweensOf(loop);
          loop.timeScale(0);
          view.setPointerCapture(event.pointerId);
        };
        const move = (event: PointerEvent) => {
          if (!dragging || !loop) return;
          loop.totalTime(startTime - (event.clientX - startX) / SPEED);
        };
        const up = (event: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          if (view.hasPointerCapture(event.pointerId))
            view.releasePointerCapture(event.pointerId);
          if (event.pointerType !== "mouse") ease(1);
          else resumeIfFree();
        };
        const enter = (event: PointerEvent) => {
          if (event.pointerType === "mouse") ease(0);
        };
        const leave = (event: PointerEvent) => {
          if (event.pointerType === "mouse") resumeIfFree();
        };
        const focusIn = () => ease(0);
        const focusOut = (event: FocusEvent) => {
          if (!view.contains(event.relatedTarget as Node)) resumeIfFree();
        };

        view.addEventListener("pointerdown", down);
        view.addEventListener("pointermove", move);
        view.addEventListener("pointerup", up);
        view.addEventListener("pointercancel", up);
        view.addEventListener("pointerenter", enter);
        view.addEventListener("pointerleave", leave);
        view.addEventListener("focusin", focusIn);
        view.addEventListener("focusout", focusOut);
        let timer = 0;
        const onResize = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(build, 150);
        };
        window.addEventListener("resize", onResize);

        return () => {
          view.removeEventListener("pointerdown", down);
          view.removeEventListener("pointermove", move);
          view.removeEventListener("pointerup", up);
          view.removeEventListener("pointercancel", up);
          view.removeEventListener("pointerenter", enter);
          view.removeEventListener("pointerleave", leave);
          view.removeEventListener("focusin", focusIn);
          view.removeEventListener("focusout", focusOut);
          window.removeEventListener("resize", onResize);
          window.clearTimeout(timer);
          loop?.kill();
          loopRef.current = null;
        };
      });
    },
    { scope: root },
  );

  /** ← → : step one card (moving: nudge the paused loop; still: the row scrolls natively). */
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const loop = loopRef.current;
    if (!loop) return;
    event.preventDefault();
    const dir = event.key === "ArrowRight" ? 1 : -1;
    gsap.to(loop, {
      totalTime: loop.totalTime() + dir * (stepRef.current / SPEED),
      duration: 0.6,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const scrollBy = (dir: number) => {
    const view = viewport.current;
    const first = view?.querySelector<HTMLElement>("li");
    if (!view || !first) return;
    view.scrollBy({
      left: dir * (first.offsetWidth + parseFloat(getComputedStyle(first).marginRight)),
      behavior: "smooth",
    });
  };

  const control =
    "flex size-11 items-center justify-center rounded-full text-cream shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] transition-colors hover:bg-cream hover:text-stage";

  return (
    <div ref={root} className="relative">
      <div
        ref={viewport}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${label}. Use the left and right arrow keys to move through the reviews.`}
        tabIndex={0}
        onKeyDown={onKey}
        className="t-viewport focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-persimmon"
      >
        <ul data-track="" className="flex w-max">
          {half.map((card, i) =>
            i < cards.length ? (
              <li key={`a-${i}`} className="t-slide shrink-0">
                {card}
              </li>
            ) : (
              <li
                key={`a-${i}`}
                aria-hidden="true"
                inert
                className="t-slide t-dup shrink-0"
              >
                {card}
              </li>
            ),
          )}
          {half.map((card, i) => (
            <li
              key={`b-${i}`}
              aria-hidden="true"
              inert
              className="t-slide t-dup shrink-0"
            >
              {card}
            </li>
          ))}
        </ul>
      </div>

      {/* Manual controls: reduced motion only */}
      <div className="t-manual mx-auto mt-8 max-w-(--aurel-max-width) gap-2 px-(--aurel-gutter)">
        <button
          type="button"
          aria-label="Previous review"
          onClick={() => scrollBy(-1)}
          className={control}
        >
          <Arrow className="rotate-180" />
        </button>
        <button
          type="button"
          aria-label="Next review"
          onClick={() => scrollBy(1)}
          className={control}
        >
          <Arrow />
        </button>
      </div>
    </div>
  );
}

"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Shared scroll choreography, declared with data attributes so sections can
 * stay Server Components. Each effect is used where it suits the content,
 * not applied to everything:
 *
 *   [data-lines]    heading whose [data-line] > span rise once on entry
 *   [data-words]    statement whose [data-word] children light up with scroll
 *   [data-pill]     inline photo that opens from its centre with scroll (clip only)
 *   [data-reveal]   frame that unmasks upward once, as it enters
 *   [data-speed-y]  desktop only: overlapping photo drifting by that % of its
 *                   height while it crosses the viewport (layered depth)
 *
 * Tweens use transform, opacity and clip-path only. Everything lives inside
 * useGSAP's context and one matchMedia block, so it is reverted on unmount,
 * never created under reduced motion, and rebuilt when crossing 1024px.
 * Elements not rendered at the current breakpoint are skipped. Content is
 * fully visible without JavaScript: start states are only ever set here.
 */
export function ScrollFX({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const all = (selector: string) =>
        Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
          (el) => el.getClientRects().length > 0,
        );

      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (context) => {
          if (!context.conditions?.motion) return;

          all("[data-lines]").forEach((heading) => {
            gsap.fromTo(
              heading.querySelectorAll("[data-line] > span"),
              { yPercent: 110 },
              {
                yPercent: 0,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.08,
                scrollTrigger: { trigger: heading, start: "top 88%", once: true },
              },
            );
          });

          all("[data-words]").forEach((block) => {
            gsap.fromTo(
              block.querySelectorAll("[data-word]"),
              { opacity: 0.14 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.06,
                scrollTrigger: {
                  trigger: block,
                  start: "top 78%",
                  end: "bottom 55%",
                  scrub: 0.5,
                },
              },
            );
          });

          // Pills open from the centre with a clip, never by changing their
          // width: the sentence keeps its line breaks, so nothing below moves
          // (a width tween re-wrapped the text and shifted the page ~1 line).
          all("[data-pill]").forEach((pill) => {
            gsap.fromTo(
              pill,
              { clipPath: "inset(0% 50% 0% 50% round 999px)", opacity: 0.4 },
              {
                clipPath: "inset(0% 0% 0% 0% round 999px)",
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: pill,
                  start: "top 85%",
                  end: "top 45%",
                  scrub: 0.6,
                },
              },
            );
          });

          // Reveals: batched so a row of frames opens in sequence with one trigger each.
          ScrollTrigger.batch(all("[data-reveal]"), {
            start: "top 90%",
            once: true,
            onEnter: (batch) =>
              gsap.fromTo(
                batch,
                { clipPath: "inset(100% 0% 0% 0%)" },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 1.2,
                  ease: "expo.out",
                  stagger: 0.09,
                  clearProps: "clipPath",
                },
              ),
          });
          // Hide revealable frames that start below the fold until their batch fires.
          all("[data-reveal]").forEach((el) => {
            if (el.getBoundingClientRect().top > window.innerHeight * 0.9) {
              gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)" });
            }
          });

          if (!context.conditions?.desktop) return;
          all("[data-speed-y]").forEach((el) => {
            const speed = Number(el.dataset.speedY) || 0;
            gsap.fromTo(
              el,
              { yPercent: -speed / 2 },
              {
                yPercent: speed / 2,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        },
      );

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      return () => window.removeEventListener("load", refresh);
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}

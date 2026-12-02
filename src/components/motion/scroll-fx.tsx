"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Shared scroll reveals — deliberately small.
 *
 *   [data-lines]   heading whose [data-line] > span lift in once
 *   [data-reveal]  block that fades up once (batched: one trigger handler
 *                  for many elements, staggered within each batch)
 *
 * Design rules (Phase 02 performance pass):
 *  - transform + opacity only; no scrub, no pin, no layout properties
 *  - fire once, short (≤ 0.7 s), early (as the element enters the bottom
 *    of the viewport) so fast scrolling never lands on hidden content
 *  - `end: "max"` means anything already scrolled past is revealed at once
 *    (anchor jumps, reloads mid-page)
 *  - everything lives in useGSAP's context + one matchMedia, so it is
 *    reverted on unmount and skipped entirely under reduced motion
 */
export function ScrollFX({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const visible = (selector: string) =>
        Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
          (el) => el.getClientRects().length > 0,
        );

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lines = visible("[data-lines] [data-line] > span");
        gsap.set(lines, { yPercent: 100 });
        ScrollTrigger.batch(lines, {
          start: "top 94%",
          end: "max",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              yPercent: 0,
              duration: 0.7,
              ease: "expo.out",
              stagger: 0.06,
            }),
        });

        const blocks = visible("[data-reveal]");
        gsap.set(blocks, { autoAlpha: 0, y: 24 });
        ScrollTrigger.batch(blocks, {
          start: "top 94%",
          end: "max",
          once: true,
          interval: 0.08,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.05,
              overwrite: true,
            }),
        });
      });
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}

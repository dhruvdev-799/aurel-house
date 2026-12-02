"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Offset of `el` from `root`, ignoring transforms (offset* is layout-only). */
function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/** Width of the longest line of text in `el`, in layout pixels. */
function textWidth(el: HTMLElement) {
  const box = el.getBoundingClientRect();
  if (!box.width) return el.offsetWidth;
  let widest = 0;
  el.querySelectorAll("[data-rise] > span").forEach((line) => {
    const range = document.createRange();
    range.selectNodeContents(line);
    widest = Math.max(widest, range.getBoundingClientRect().width);
  });
  // Convert from rendered (possibly scaled) to layout pixels.
  return widest ? (widest / box.width) * el.offsetWidth : el.offsetWidth;
}

/**
 * Hero scroll story — "under the cloche". The opening and the entrance are
 * pure CSS (components.css) and animate wrapper elements only; this
 * timeline animates the inner elements, so the two never compete.
 *
 * Desktop (≥1024px, motion allowed): pinned for one and a half extra
 * screens and scrubbed with the scrollbar, so scrolling is never locked:
 *   0.00–0.38  the photograph draws into the cloche; the room around it
 *              softens into a blurred copy (depth of field); the headline
 *              steps aside so it never covers the food
 *   0.00–0.55  the camera pushes in on the piped chocolate
 *   0.25–0.45  the persimmon line of the opening returns to trace the cloche
 *   0.55–0.85  the finished cake wipes up inside it; the room follows
 *   0.22–0.70  three chapters follow the story, with a hairline progress
 *   0.85–1.00  the stage tone rises: the hero melts into the next section
 * Mobile and tablet: no pin — a gentle push-in while the photograph rounds
 * into a simplified cloche as the hero scrolls away.
 * Reduced motion: none of this; frame 1 is the complete hero.
 */
export function HeroMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLElement>(null);

  useEffect(() => {
    // After the opening has played once, skip it on in-app returns.
    const timer = window.setTimeout(
      () => document.documentElement.classList.add("intro-played"),
      3200,
    );
    return () => window.clearTimeout(timer);
  }, []);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = (s: string) => root.querySelector<HTMLElement>(s);
      const canvas = q("[data-canvas]");
      const media = q("[data-canvas-media]");
      const result = q("[data-canvas-result]");
      const resultMedia = q("[data-result-media]");
      const grade = q("[data-grade]");
      const depth = q("[data-depth]");
      const depthB = q("[data-depth-b]");
      const arch = q("[data-arch]");
      const archLine = q("[data-arch-line]");
      const kicker = q("[data-hero-kicker]");
      const range = q("[data-hero-range]");
      const title = q("[data-hero-title]");
      const fade = q("[data-hero-fade]");
      const chapters = Array.from(root.querySelectorAll<HTMLElement>("[data-chapter]"));
      const progress = Array.from(root.querySelectorAll<HTMLElement>("[data-progress]"));
      if (!canvas || !media) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        if (!arch) return;

        // The cloche window, from the CSS-sized box, as a clip-path string.
        const cloche = () => {
          const W = root.clientWidth;
          const H = root.clientHeight;
          const { x, y } = offsetWithin(arch, root);
          const w = arch.offsetWidth;
          const h = arch.offsetHeight;
          const r = w / 2;
          return `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${r}px ${r}px 18px 18px)`;
        };
        // How far the headline must shrink to clear the cloche's left edge.
        const titleScale = () => {
          if (!title) return 1;
          const left = offsetWithin(title, root).x;
          const room = offsetWithin(arch, root).x - 40 - left;
          return gsap.utils.clamp(0.42, 1, room / textWidth(title));
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // The photograph draws into the cloche; the room softens around it.
        tl.fromTo(
          canvas,
          { clipPath: "inset(0px 0px 0px 0px round 0px 0px 0px 0px)" },
          { clipPath: cloche, duration: 0.38, ease: "power2.inOut" },
          0,
        )
          .fromTo(
            media,
            { scale: 1, xPercent: 0, yPercent: 0 },
            {
              scale: 1.42,
              xPercent: -5,
              yPercent: -20,
              duration: 0.55,
              ease: "power1.inOut",
            },
            0,
          )
          .fromTo(depth, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.05);
        if (grade) tl.fromTo(grade, { opacity: 1 }, { opacity: 0.2, duration: 0.35 }, 0);
        if (title)
          tl.fromTo(
            title,
            { scale: 1 },
            { scale: titleScale, duration: 0.38, ease: "power2.inOut" },
            0,
          );
        const supporting = [kicker, range].filter(Boolean);
        if (supporting.length)
          tl.fromTo(
            supporting,
            { autoAlpha: 1, y: 0 },
            { autoAlpha: 0, y: -12, duration: 0.15 },
            0,
          );

        // The persimmon line of the opening traces the cloche.
        if (archLine)
          tl.fromTo(
            archLine,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, ease: "power1.inOut" },
            0.25,
          );

        // The finished cake wipes up inside the cloche; the room follows.
        if (result)
          tl.fromTo(
            result,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3, ease: "power2.inOut" },
            0.55,
          );
        if (resultMedia)
          tl.fromTo(
            resultMedia,
            { scale: 1.25 },
            { scale: 1, duration: 0.4, ease: "power2.out" },
            0.55,
          );
        if (depthB)
          tl.fromTo(depthB, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.58);

        // Chapters and their hairline progress.
        const [c0, c1, c2] = chapters;
        if (c0 && c1 && c2) {
          tl.fromTo(
            c0,
            { autoAlpha: 1, y: 0 },
            { autoAlpha: 0, y: -14, duration: 0.08 },
            0.22,
          )
            .fromTo(
              c1,
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0, duration: 0.1 },
              0.3,
            )
            .to(c1, { autoAlpha: 0, y: -14, duration: 0.08 }, 0.55)
            .fromTo(
              c2,
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0, duration: 0.1 },
              0.63,
            );
        }
        const spans = [
          [0, 0.3],
          [0.3, 0.32],
          [0.62, 0.23],
        ] as const;
        progress.forEach((bar, i) => {
          const [at, duration] = spans[i] ?? [0, 0];
          tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration }, at);
        });

        // Hand-off to the next section, on the same stage tone.
        if (fade) tl.fromTo(fade, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.85);
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const content = title?.parentElement?.parentElement;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(media, { scale: 1 }, { scale: 1.16 }, 0);
        // The cloche, simplified: the photograph rounds into a dome as it leaves.
        tl.fromTo(
          canvas,
          { clipPath: "inset(0px 0px 0px 0px round 0px 0px 0px 0px)" },
          {
            clipPath: () => {
              const w = root.clientWidth;
              const side = Math.round(w * 0.07);
              const r = Math.round((w - side * 2) / 2);
              return `inset(0px ${side}px ${Math.round(root.clientHeight * 0.06)}px ${side}px round ${r}px ${r}px 20px 20px)`;
            },
            duration: 0.6,
            ease: "power2.out",
          },
          0,
        );
        if (content) tl.to(content, { yPercent: -10, autoAlpha: 0.35 }, 0);
        if (fade) tl.fromTo(fade, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.4);
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      data-hero=""
      aria-labelledby="hero-title"
      className="relative h-svh min-h-[38rem] overflow-hidden bg-stage text-cream"
    >
      {children}
    </section>
  );
}

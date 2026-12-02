"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { images, type ImageKey } from "@/content/images";
import { cn } from "@/lib/utils";

type Props = {
  set: ImageKey[];
  /** Responsive `sizes` — match the rendered width. */
  sizes: string;
  /** Time each image is shown, in ms. */
  interval?: number;
  /** Extra delay before the first change, so neighbouring frames never change together. */
  offset?: number;
  /** `fade`: crossfade with a slow settle. `wipe`: the next image wipes in from the right. */
  transition?: "fade" | "wipe";
  /** Pause while the visitor is reading or pointing at the frame. */
  paused?: boolean;
  className?: string;
};

/**
 * A frame that slowly cycles through its own image set, in a loop.
 *
 *  - Changes only while the frame is on screen, the tab is visible and the
 *    visitor is not pointing at or focused inside it (`paused`).
 *  - Never moves under reduced motion: the first image is the still.
 *  - Loads lazily: only the current image and the next one are mounted, so a
 *    set costs one image until it starts to cycle.
 *  - The incoming image always fades in over the outgoing one, which stays
 *    opaque underneath, so there is no dip to the background mid-change.
 *  - Only the image on show carries alt text; the others are hidden.
 */
export function ImageCycle({
  set,
  sizes,
  interval = 5200,
  offset = 0,
  transition = "fade",
  paused = false,
  className,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ index: 0, prev: -1, seen: 0 });
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0);
  const started = useRef(false);
  const count = set.length;

  useEffect(() => {
    const el = ref.current;
    if (!el || count < 2) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(!!entry?.isIntersecting),
      {
        threshold: 0.2,
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  useEffect(() => {
    if (!visible || paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => {
        started.current = true;
        // Hidden tab: wait another round instead of changing unseen.
        if (document.hidden) return setTick((t) => t + 1);
        setState((s) => {
          const index = (s.index + 1) % count;
          return { index, prev: s.index, seen: Math.max(s.seen, index) };
        });
      },
      started.current ? interval : interval + offset,
    );
    return () => window.clearTimeout(timer);
  }, [visible, paused, count, interval, offset, state.index, tick]);

  return (
    <div ref={ref} className={cn("frame absolute inset-0", className)}>
      {set.map((key, i) => {
        const active = i === state.index;
        const prev = i === state.prev;
        // Mount what has been shown, plus the next image (preloaded, hidden).
        const mounted = i <= state.seen + 1 || (state.seen + 1 >= count && i === 0);
        if (!mounted) return null;
        const image = images[key];
        return (
          <div
            key={key}
            aria-hidden={active ? undefined : true}
            className={cn(
              "cycle-layer absolute inset-0",
              transition === "wipe" ? "cycle-wipe" : "cycle-fade",
              active && "is-active",
              prev && "is-prev",
            )}
          >
            <Image
              src={image.src}
              alt={active ? image.alt : ""}
              fill
              sizes={sizes}
              className="object-cover"
            />
          </div>
        );
      })}
    </div>
  );
}

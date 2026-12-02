"use client";

import { useEffect, useRef, useState } from "react";
import { videos, type VideoKey } from "@/content/images";
import { cn } from "@/lib/utils";

type Props = { video: VideoKey; className?: string; position?: string };

/* One coordinator for the page: only the most visible clip plays. */
const visibility = new Map<HTMLVideoElement, number>();
function settle() {
  let best: HTMLVideoElement | null = null;
  let bestRatio = 0.15;
  visibility.forEach((ratio, el) => {
    if (ratio > bestRatio) {
      best = el;
      bestRatio = ratio;
    }
  });
  visibility.forEach((_, el) => {
    if (el === best)
      el.play().catch(() => {}); // blocked autoplay: poster stays
    else el.pause();
  });
}

/**
 * Muted, looping, inline video that only loads and plays while on screen.
 *
 *  - Nothing but the poster is fetched until the frame nears the viewport.
 *  - Only the single most visible clip on the page plays; others pause.
 *  - Pauses when it leaves the viewport or the tab is hidden.
 *  - Never autoplays under reduced motion or the Save-Data hint: the poster
 *    stays as a still photograph. If the browser blocks autoplay, the poster
 *    stays too, and the gallery lightbox offers full playback controls.
 *  - Always muted; there is no audio track.
 */
export function InViewVideo({ video, className, position }: Props) {
  const media = videos[video];
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData;
    if (reduce || saveData) return;

    // Two observers: a generous margin starts loading just before the frame
    // arrives; the real viewport decides playback, so a clip just off screen
    // never keeps playing.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setLoad(true);
      },
      { rootMargin: "300px 0px" },
    );
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        visibility.set(el, entry.isIntersecting ? entry.intersectionRatio : 0);
        settle();
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    near.observe(el);
    io.observe(el);
    const onVisibility = () => (document.hidden ? el.pause() : settle());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      near.disconnect();
      io.disconnect();
      visibility.delete(el);
      el.pause();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Sources mount after the first render that sets `load`: load them, then
  // let the coordinator decide whether this clip should be the one playing.
  useEffect(() => {
    const el = ref.current;
    if (!load || !el) return;
    el.load();
    settle();
  }, [load]);

  return (
    <video
      ref={ref}
      className={cn("h-full w-full object-cover", className)}
      style={position ? { objectPosition: position } : undefined}
      poster={media.poster}
      width={media.width}
      height={media.height}
      muted
      loop
      playsInline
      preload="none"
      aria-label={media.label}
      disablePictureInPicture
    >
      {load ? (
        <>
          <source src={media.webm} type="video/webm" />
          <source src={media.mp4} type="video/mp4" />
        </>
      ) : null}
    </video>
  );
}

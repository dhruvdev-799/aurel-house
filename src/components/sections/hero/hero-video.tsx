"use client";

import { useEffect, useRef, useState } from "react";
import { videos, type VideoKey } from "@/content/media";

/**
 * Optional cinematic loop over the hero photograph. The photograph is
 * always the poster and the LCP element; the video is only attached after
 * the page has loaded and the browser is idle, and never on reduced motion,
 * Save-Data or slow connections. It fades in only once it can play.
 */
export function HeroVideo({ video }: { video: VideoKey }) {
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (reduce || connection?.saveData || /2g/.test(connection?.effectiveType ?? ""))
      return;

    const start = () => setEnabled(true);
    const idle = () =>
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(start)
        : setTimeout(start, 600);
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => window.removeEventListener("load", idle);
  }, []);

  if (!enabled) return null;
  const meta = videos[video];

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000"
      style={{ opacity: playing ? 1 : 0 }}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      onPlaying={() => setPlaying(true)}
    >
      {meta.sources.map((source) => (
        <source key={source.src} src={source.src} type={source.type} />
      ))}
    </video>
  );
}

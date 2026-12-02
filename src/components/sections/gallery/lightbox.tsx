"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { GalleryItem } from "@/content/home";
import { images } from "@/content/images";
import { videos } from "@/content/media";
import { Arrow } from "@/components/ui/button-link";
import { itemLabel } from "@/components/sections/gallery/items";

type LightboxProps = {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

/**
 * Gallery lightbox. Photographs at full size; videos with native controls,
 * their poster, and `preload="metadata"` so the file streams only when the
 * viewer presses play. Arrow keys browse, Escape closes, focus returns to
 * the tile that opened it.
 */
export function Lightbox({ items, index, onClose, onNavigate }: LightboxProps) {
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const item = index === null ? undefined : items[index];
  const isOpen = Boolean(item);
  const count = items.length;

  useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("scroll-locked");
    const timer = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      document.documentElement.classList.remove("scroll-locked");
      window.clearTimeout(timer);
      returnFocus.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onNavigate((index + 1) % count);
      if (event.key === "ArrowLeft") onNavigate((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, index, count, onClose, onNavigate]);

  return createPortal(
    <AnimatePresence>
      {item && index !== null ? (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={itemLabel(item)}
          className="fixed inset-0 z-[70] flex flex-col bg-stage/95 text-cream backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="flex items-center justify-between gap-4 px-(--aurel-gutter) py-4">
            <p className="truncate text-sm text-ash">
              {index + 1} / {count} · {itemLabel(item)}
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                aria-label="Previous"
                className="flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] hover:bg-cream hover:text-stage"
                onClick={() => onNavigate((index - 1 + count) % count)}
              >
                <Arrow className="rotate-180" />
              </button>
              <button
                type="button"
                aria-label="Next"
                className="flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] hover:bg-cream hover:text-stage"
                onClick={() => onNavigate((index + 1) % count)}
              >
                <Arrow />
              </button>
              <button
                ref={closeRef}
                type="button"
                className="ml-1 min-h-11 rounded-full bg-cream px-5 text-sm font-semibold text-stage"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>

          <div className="relative flex-1">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={item.kind === "image" ? item.image : item.video}
                className="absolute inset-4 flex items-center justify-center sm:inset-8"
                initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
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
                    className="max-h-full max-w-full rounded-2xl"
                    poster={images[videos[item.video].poster].src}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={videos[item.video].title}
                  >
                    {videos[item.video].sources.map((s) => (
                      <source key={s.src} src={s.src} type={s.type} />
                    ))}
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

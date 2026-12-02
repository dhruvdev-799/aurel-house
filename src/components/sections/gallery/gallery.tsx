"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gallery } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils";
import { itemImage, itemLabel } from "@/components/sections/gallery/items";

const Lightbox = dynamic(
  () => import("@/components/sections/gallery/lightbox").then((m) => m.Lightbox),
  { ssr: false },
);

type FilterId = (typeof gallery.filters)[number]["id"];

/**
 * Act VI — from the pass, a mixed-media portfolio on the dark stage.
 * Filters re-flow the grid with a layout animation; video tiles show their
 * poster and a play mark and load nothing until opened in the lightbox.
 */
export function Gallery() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterId>("all");
  const [open, setOpen] = useState<number | null>(null);
  const [lightboxLoaded, setLightboxLoaded] = useState(false);

  const shown = useMemo(
    () => gallery.items.filter((item) => filter === "all" || item.category === filter),
    [filter],
  );
  const close = useCallback(() => setOpen(null), []);

  return (
    <section
      id={gallery.id}
      aria-labelledby="gallery-title"
      className="relative z-10 -mt-8 rounded-t-[2rem] bg-stage px-(--aurel-gutter) py-20 text-cream lg:-mt-12 lg:rounded-t-[3rem] lg:py-28"
    >
      <div className="mx-auto max-w-(--aurel-max-width)">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="gallery-title"
            lines={gallery.title}
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <div
            role="group"
            aria-label="Filter the gallery"
            className="-mx-(--aurel-gutter) flex [scrollbar-width:none] gap-2 overflow-x-auto px-(--aurel-gutter) lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {gallery.filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors duration-300",
                  filter === f.id
                    ? "bg-persimmon text-stage"
                    : "text-cream shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] hover:bg-cream/10",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <motion.ul
          layout={!reduceMotion}
          className="mt-10 grid grid-flow-dense auto-rows-[9rem] grid-cols-2 gap-2 sm:auto-rows-[12rem] sm:grid-cols-3 sm:gap-3 lg:mt-14 lg:auto-rows-[14rem] lg:grid-cols-4 lg:gap-4"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((item) => {
              const image = itemImage(item);
              const index = shown.indexOf(item);
              const key = item.kind === "image" ? item.image : item.video;
              return (
                <motion.li
                  key={key}
                  layout={!reduceMotion}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
                  }
                  className={cn(
                    "relative",
                    item.shape === "tall" && "row-span-2",
                    item.shape === "wide" && "col-span-2",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxLoaded(true);
                      setOpen(index);
                    }}
                    data-cursor={item.kind === "video" ? "Play" : "View"}
                    aria-label={`${item.kind === "video" ? "Play video" : "View photograph"}: ${itemLabel(item)}`}
                    className="zoom-on-hover group block h-full w-full overflow-hidden rounded-stage-sm text-left"
                  >
                    <span className="frame block h-full w-full">
                      <Image
                        src={image.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        className="object-cover"
                      />
                    </span>
                    {item.kind === "video" ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-stage/25">
                        <span className="flex size-14 items-center justify-center rounded-full bg-persimmon text-stage transition-transform duration-500 group-hover:scale-110">
                          <svg
                            viewBox="0 0 12 12"
                            className="ml-0.5 size-4"
                            aria-hidden="true"
                          >
                            <path d="M2 1l9 5-9 5z" fill="currentColor" />
                          </svg>
                        </span>
                      </span>
                    ) : null}
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      </div>

      {lightboxLoaded ? (
        <Lightbox items={shown} index={open} onClose={close} onNavigate={setOpen} />
      ) : null}
    </section>
  );
}

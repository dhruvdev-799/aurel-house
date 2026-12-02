"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { catalogue, type CatalogueCategory } from "@/content/home";
import { Photo } from "@/components/media/photo";
import { Arrow } from "@/components/ui/button-link";
import { requestEnquiry } from "@/lib/enquiry-intent";

type ProductSheetProps = {
  category: CatalogueCategory | null;
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

const ease = [0.16, 1, 0.3, 1] as const;

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full px-3 py-1.5 text-sm shadow-[inset_0_0_0_1px_var(--aurel-line-light)]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/**
 * Creation detail sheet (porcelain): image, description, typical
 * ingredients, sizes, variations, allergen guidance and an enquiry action
 * that pre-fills the form. Loaded on demand; rendered through a portal.
 * Shows a visible sample-content note until the catalogue is confirmed.
 */
export function ProductSheet({
  category,
  index,
  onClose,
  onNavigate,
}: ProductSheetProps) {
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const item = category && index !== null ? category.items[index] : undefined;
  const count = category?.items.length ?? 0;
  const isOpen = Boolean(item);

  useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("scroll-locked");
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);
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
      {item && category && index !== null ? (
        <div key="sheet" className="fixed inset-0 z-[60]">
          <motion.button
            type="button"
            aria-label="Close details"
            className="absolute inset-0 bg-stage/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            className="absolute inset-x-0 bottom-0 flex max-h-[92svh] flex-col overflow-y-auto rounded-t-[1.75rem] bg-porcelain text-ink sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[min(38rem,92vw)] sm:rounded-t-none sm:rounded-l-[1.75rem]"
            initial={reduceMotion ? { opacity: 0 } : { y: "100%", x: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            transition={{ duration: 0.55, ease }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-porcelain/95 px-6 py-4 backdrop-blur sm:px-8">
              <p className="text-sm text-ink-soft">
                {category.name} · {index + 1} of {count}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous creation"
                  className="flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-light)] hover:bg-ink hover:text-cream"
                  onClick={() => onNavigate((index - 1 + count) % count)}
                >
                  <Arrow className="rotate-180" />
                </button>
                <button
                  type="button"
                  aria-label="Next creation"
                  className="flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-light)] hover:bg-ink hover:text-cream"
                  onClick={() => onNavigate((index + 1) % count)}
                >
                  <Arrow />
                </button>
                <button
                  ref={closeRef}
                  type="button"
                  className="ml-1 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-cream"
                  onClick={onClose}
                >
                  Close
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                className="px-6 pb-10 sm:px-8"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease }}
              >
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl">
                  <Photo
                    image={item.image}
                    sizes="(min-width: 640px) 38rem, 100vw"
                    fill
                    eager
                  />
                </div>

                {catalogue.status === "sample" ? (
                  <p className="mt-5 inline-flex rounded-full bg-saffron/25 px-3 py-1.5 text-xs font-semibold text-ink">
                    {catalogue.sampleNote}
                  </p>
                ) : null}

                <h3
                  id="sheet-title"
                  className="mt-5 text-[clamp(2.5rem,2rem+2.5vw,4rem)]"
                >
                  {item.name}
                </h3>
                <p className="mt-3 text-lg leading-relaxed text-ink-soft">
                  {item.description}
                </p>

                <dl className="mt-8 grid gap-6 border-t border-line-light pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-semibold">Typical ingredients</dt>
                    <dd className="mt-2 text-base text-ink-soft">
                      {item.ingredients.join(" · ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold">Sizes & portions</dt>
                    <dd className="mt-2 text-base text-ink-soft">{item.sizes}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-sm font-semibold">Made as</dt>
                    <dd className="mt-2">
                      <Chips items={item.variations} />
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-linen p-4 sm:col-span-2">
                    <dt className="text-sm font-semibold">Allergens</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-ink-soft">
                      {catalogue.allergenNote}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  className="btn btn-ink mt-8 w-full sm:w-auto"
                  onClick={() => {
                    onClose();
                    window.setTimeout(
                      () =>
                        requestEnquiry({
                          path: "order",
                          category: category.name,
                          product: item.name,
                        }),
                      320,
                    );
                  }}
                >
                  <span>Enquire about {item.name.toLowerCase()}</span>
                  <Arrow />
                </button>
              </motion.div>
            </AnimatePresence>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

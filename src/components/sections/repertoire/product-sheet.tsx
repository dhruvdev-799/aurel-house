"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { repertoire, type Act } from "@/content/home";
import { Photo } from "@/components/media/photo";
import { Arrow } from "@/components/ui/button-link";
import { requestEnquiry } from "@/lib/enquiry-intent";

type ProductSheetProps = {
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

const ease = [0.16, 1, 0.3, 1] as const;

function Chips({ items, outline }: { items: string[]; outline?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={
            outline
              ? "rounded-full px-3 py-1.5 text-sm shadow-[inset_0_0_0_1px_var(--aurel-line-light)]"
              : "rounded-full bg-ink px-3 py-1.5 text-sm text-cream"
          }
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/**
 * Product sheet on porcelain: a side sheet on desktop, a full-height sheet
 * on mobile. Shows description, typical components, allergens, variations
 * and an enquiry action that pre-fills the quotation form. Previous/next
 * browse the repertoire without closing.
 */
export function ProductSheet({ index, onClose, onNavigate }: ProductSheetProps) {
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const acts = repertoire.acts;
  const act: Act | undefined = index === null ? undefined : acts[index];
  // Portal target exists only in the browser; pinned sections must not contain the sheet.
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (index === null) return;
    document.documentElement.classList.add("scroll-locked");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onNavigate((index + 1) % acts.length);
      if (event.key === "ArrowLeft") onNavigate((index - 1 + acts.length) % acts.length);
    };
    window.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => closeRef.current?.focus(), 120);
    return () => {
      document.documentElement.classList.remove("scroll-locked");
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [index, onClose, onNavigate, acts.length]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {act && index !== null ? (
        <div key="sheet" className="fixed inset-0 z-[60]">
          <motion.button
            type="button"
            aria-label="Close product details"
            className="absolute inset-0 bg-stage/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            className="absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto bg-porcelain text-ink sm:w-[min(40rem,92vw)] sm:rounded-l-[1.75rem]"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: "0%" }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.75, ease }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-porcelain/90 px-6 py-4 backdrop-blur sm:px-8">
              <p className="text-sm text-ink-soft">
                {index + 1} of {acts.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-light)] transition-colors hover:bg-ink hover:text-cream"
                  aria-label="Previous"
                  onClick={() => onNavigate((index - 1 + acts.length) % acts.length)}
                >
                  <Arrow className="rotate-180" />
                </button>
                <button
                  type="button"
                  className="flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-light)] transition-colors hover:bg-ink hover:text-cream"
                  aria-label="Next"
                  onClick={() => onNavigate((index + 1) % acts.length)}
                >
                  <Arrow />
                </button>
                <button
                  ref={closeRef}
                  type="button"
                  className="ml-2 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-cream"
                  onClick={onClose}
                >
                  Close
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={act.id}
                className="px-6 pb-10 sm:px-8"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease }}
              >
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl">
                  <Photo
                    image={act.image}
                    sizes="(min-width: 640px) 40rem, 100vw"
                    fill
                    eager
                  />
                </div>

                <h3
                  id="sheet-title"
                  className="mt-8 text-[clamp(2.75rem,2rem+3vw,4.5rem)]"
                >
                  {act.name}
                </h3>
                <p className="mt-4 text-lg leading-relaxed text-ink-soft">
                  {act.description}
                </p>

                <div className="mt-8 grid gap-8 border-t border-line-light pt-8">
                  <div>
                    <h4 className="text-sm font-semibold">Made as</h4>
                    <div className="mt-3">
                      <Chips items={act.variations} outline />
                    </div>
                  </div>

                  {/* Client-supplied ingredient highlights only. */}
                  {act.highlights && act.highlights.length > 0 ? (
                    <div>
                      <h4 className="text-sm font-semibold">Ingredient highlights</h4>
                      <ul className="mt-3 space-y-2 text-base text-ink-soft">
                        {act.highlights.map((line) => (
                          <li key={line} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 size-1.5 shrink-0 rounded-full bg-persimmon"
                            />
                            {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div>
                    <h4 className="text-sm font-semibold">Allergens and dietary needs</h4>
                    {act.allergens && act.allergens.length > 0 ? (
                      <div className="mt-3">
                        <Chips items={act.allergens} />
                      </div>
                    ) : null}
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {repertoire.allergenNote}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-ink mt-10 w-full sm:w-auto"
                  onClick={() => {
                    onClose();
                    window.setTimeout(() => requestEnquiry(act.enquiry), 350);
                  }}
                >
                  <span>{act.cta}</span>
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

const noopSubscribe = () => () => {};

"use client";

import dynamic from "next/dynamic";
import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { catalogue } from "@/content/home";
import { Heading } from "@/components/ui/heading";
import { Photo } from "@/components/media/photo";
import { Arrow } from "@/components/ui/button-link";
import { cn } from "@/lib/utils";

// The detail sheet is only downloaded the first time someone opens a creation.
const ProductSheet = dynamic(
  () =>
    import("@/components/sections/catalogue/product-sheet").then((m) => m.ProductSheet),
  { ssr: false },
);

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Act III — the repertoire as a catalogue. Four collection tabs; each shows
 * a large feature photograph beside a list of its creations. On desktop the
 * feature follows the creation under the pointer or keyboard focus; on
 * mobile the rows carry their own thumbnails. Any creation opens its sheet.
 */
export function Catalogue() {
  const reduceMotion = useReducedMotion();
  const baseId = useId();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [preview, setPreview] = useState(0);
  const [open, setOpen] = useState<{ category: number; item: number } | null>(null);
  const [sheetLoaded, setSheetLoaded] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const category = catalogue.categories[categoryIndex]!;
  const featured = category.items[preview] ?? category.items[0]!;

  const selectCategory = (index: number) => {
    setCategoryIndex(index);
    setPreview(0);
  };

  const onTabKey = (event: React.KeyboardEvent, index: number) => {
    const count = catalogue.categories.length;
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % count;
    else if (event.key === "ArrowLeft") next = (index - 1 + count) % count;
    else return;
    event.preventDefault();
    selectCategory(next);
    tabRefs.current[next]?.focus();
  };

  const openItem = (item: number) => {
    setSheetLoaded(true);
    setOpen({ category: categoryIndex, item });
  };
  const close = useCallback(() => setOpen(null), []);
  const navigate = useCallback(
    (item: number) => setOpen((current) => (current ? { ...current, item } : current)),
    [],
  );

  return (
    <section
      id={catalogue.id}
      aria-labelledby="repertoire-title"
      className="bg-porcelain px-(--aurel-gutter) pb-24 text-ink lg:pb-32"
    >
      <div className="mx-auto max-w-(--aurel-max-width) border-t border-line-light pt-16 lg:pt-24">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <Heading
            id="repertoire-title"
            lines={catalogue.title}
            accentClassName="text-persimmon"
            className="text-[clamp(3rem,1.4rem+6vw,8rem)]"
          />
          <p className="max-w-xs text-base text-ink-soft">{catalogue.intro}</p>
        </div>

        {/* Collection tabs */}
        <div
          role="tablist"
          aria-label="Collections"
          className="-mx-(--aurel-gutter) mt-10 flex [scrollbar-width:none] gap-2 overflow-x-auto px-(--aurel-gutter) lg:mx-0 lg:mt-14 lg:gap-12 lg:overflow-visible lg:border-b lg:border-line-light lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {catalogue.categories.map((item, i) => {
            const selected = i === categoryIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectCategory(i)}
                onKeyDown={(event) => onTabKey(event, i)}
                className={cn(
                  "relative shrink-0 rounded-full px-5 py-3 text-left transition-colors duration-300 lg:rounded-none lg:px-0 lg:pt-0 lg:pb-5",
                  selected
                    ? "bg-ink text-cream lg:bg-transparent lg:text-ink"
                    : "bg-linen text-ink lg:bg-transparent lg:text-ink/35 lg:hover:text-ink/70",
                )}
              >
                <span className="font-display text-base font-bold whitespace-nowrap uppercase [font-stretch:75%] lg:text-[clamp(1.75rem,1rem+1.8vw,3rem)] lg:leading-none">
                  {item.name}
                </span>
                <sup className="ml-1 hidden text-xs font-semibold lg:inline">
                  {item.items.length}
                </sup>
                {selected ? (
                  <motion.span
                    layoutId={`${baseId}-tab-bar`}
                    className="absolute inset-x-0 -bottom-px hidden h-[3px] bg-persimmon lg:block"
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${category.id}`}
          className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-6"
        >
          {/* Feature photograph (desktop) */}
          <div className="relative hidden aspect-[5/4] overflow-hidden rounded-stage lg:col-span-7 lg:block">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={featured.id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.6, ease }}
              >
                <Photo
                  image={featured.image}
                  sizes="(min-width: 1024px) 55vw, 0px"
                  fill
                />
              </motion.div>
            </AnimatePresence>
            <div
              aria-hidden="true"
              className="shade-bottom pointer-events-none absolute inset-0"
            />
            <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 text-cream">
              <div>
                <p className="font-display text-[clamp(2rem,1.2rem+2vw,3.5rem)] leading-[0.9] font-bold uppercase [font-stretch:75%]">
                  {featured.name}
                </p>
                <p className="mt-2 max-w-md text-base text-cream/85">
                  {featured.description}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-signature shrink-0"
                onClick={() => openItem(preview)}
              >
                <span>View details</span>
                <Arrow />
              </button>
            </div>
          </div>

          {/* Creations list */}
          <div className="lg:col-span-5">
            <p className="text-sm text-ink-soft">{category.line}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.ul
                key={category.id}
                className="mt-4 border-t border-line-light"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3, ease }}
              >
                {category.items.map((item, i) => (
                  <li key={item.id} className="border-b border-line-light">
                    <button
                      type="button"
                      onClick={() => openItem(i)}
                      onPointerEnter={(event) =>
                        event.pointerType === "mouse" && setPreview(i)
                      }
                      onFocus={() => setPreview(i)}
                      aria-haspopup="dialog"
                      className={cn(
                        "group flex w-full items-center gap-4 py-4 text-left transition-colors lg:py-6",
                        i === preview ? "lg:text-ink" : "lg:text-ink/55",
                      )}
                    >
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl lg:hidden">
                        <Photo image={item.image} sizes="64px" fill />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[clamp(1.6rem,1.2rem+1.4vw,2.5rem)] leading-[0.95] font-bold uppercase [font-stretch:75%]">
                          {item.name}
                        </span>
                        <span className="mt-1 block text-sm text-ink-soft">
                          {item.summary}
                        </span>
                      </span>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--aurel-line-light)] transition-colors duration-300 group-hover:bg-ink group-hover:text-cream">
                        <Arrow />
                      </span>
                    </button>
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {sheetLoaded ? (
        <ProductSheet
          category={open ? catalogue.categories[open.category]! : null}
          index={open ? open.item : null}
          onClose={close}
          onNavigate={navigate}
        />
      ) : null}
    </section>
  );
}

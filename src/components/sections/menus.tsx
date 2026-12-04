"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { menus, menusSection, type Menu } from "@/content/menus";
import { Heading } from "@/components/ui/heading";
import { Arrow } from "@/components/ui/button-link";
import { Photo } from "@/components/media/photo";
import { Magnetic } from "@/components/interactive/magnetic";
import { requestEnquiry } from "@/lib/enquiry-intent";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const wipe = [0.76, 0, 0.24, 1] as const;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/**
 * The printed menu: courses, labels and dishes. `animated` sets it line by
 * line (a menu the visitor has just chosen); otherwise it renders still (the
 * menu shown on load, and the hidden menus that hold the panel's height).
 * The menu on load is never animated: its start state would depend on
 * `useReducedMotion`, which the server cannot know, so the server and a
 * reduced-motion browser would render different HTML (hydration mismatch).
 */
function MenuCard({ menu, animated }: { menu: Menu; animated: boolean }) {
  const reduceMotion = useReducedMotion();
  // Roman numerals run across numbered courses only (an opening bread is not one).
  const numerals: (string | undefined)[][] = [];
  menu.courses.reduce((count, section) => {
    numerals.push(
      section.dishes.map((_, d) => (section.numbered ? ROMAN[count + d] : undefined)),
    );
    return count + (section.numbered ? section.dishes.length : 0);
  }, 0);
  const item = (i: number) =>
    animated
      ? {
          initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: reduceMotion ? 0.2 : 0.65,
            ease,
            delay: reduceMotion ? 0 : 0.12 + i * 0.045,
          },
        }
      : { initial: false as const };

  return (
    <div className="flex flex-col">
      <motion.div
        {...item(0)}
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
      >
        <p className="font-display text-sm font-bold tracking-[0.2em] text-(--tone-accent) uppercase [font-stretch:75%]">
          Menu {menu.number}
        </p>
        <p className="accent text-lg text-(--tone-muted)">{menu.format}</p>
      </motion.div>

      <motion.h3
        {...item(1)}
        className="mt-4 text-[clamp(3rem,1.6rem+4.6vw,6.5rem)] leading-[0.86] text-(--tone-fg)"
      >
        {menu.name}
      </motion.h3>
      <motion.p
        {...item(2)}
        className="mt-5 max-w-xl text-base leading-relaxed text-(--tone-muted) lg:text-lg"
      >
        {menu.intro}
      </motion.p>

      {/* A menu of several separate collections sets them in two columns on
          desktop, so it is not twice the height of a single sequence. */}
      <div
        className={cn(
          "mt-9 space-y-8 border-t border-(--tone-line) pt-8 lg:mt-10 lg:pt-9",
          menu.courses.length >= 4 &&
            "lg:grid lg:grid-cols-2 lg:space-y-0 lg:gap-x-10 lg:gap-y-9",
        )}
      >
        {menu.courses.map((section, s) => (
          <motion.div key={s} {...item(3 + s)}>
            {section.label ? (
              <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h4 className="font-sans text-xs font-semibold tracking-[0.18em] text-(--tone-accent) uppercase [font-stretch:100%]">
                  {section.label}
                </h4>
                {section.note ? (
                  <p className="accent text-base text-(--tone-muted)">{section.note}</p>
                ) : null}
              </div>
            ) : null}
            <ul className="space-y-3">
              {section.dishes.map((dish, d) => {
                const n = numerals[s]?.[d];
                return (
                  <li
                    key={dish}
                    className="grid grid-cols-[2.25rem_1fr] items-baseline gap-x-3 text-[clamp(1.05rem,0.95rem+0.4vw,1.3rem)] leading-snug text-(--tone-fg)"
                  >
                    <span
                      aria-hidden={n ? undefined : true}
                      className="accent text-base text-(--tone-accent)"
                    >
                      {n ?? "—"}
                    </span>
                    <span>{dish}</span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * Signature menus — the client's own menus as an exclusive collection.
 *
 * Selector: a segmented control of four large tabs (thumbnail, number, name)
 * with a cream pill that slides to the chosen menu. WAI-ARIA tabs: arrow
 * keys, Home/End, one tab stop. It carries `data-header-clear`, so the
 * floating header steps aside rather than ever covering it.
 *
 * Spread: each menu in its own colour identity, photographs on one side
 * (illustrative, and labelled as such), the printed menu on the other.
 * On desktop all four menus share one grid cell and only the chosen one is
 * visible, so the spread is always the height of the longest menu: switching
 * never makes the page jump. Below lg (one column, where the menus differ
 * most in height) only the chosen menu takes space and its frame eases to
 * the new height. The spread is revealed once on scroll (ScrollFX).
 * No prices, no dietary labels: only the dishes as supplied.
 */
export function Menus() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  /** True once the visitor has chosen a menu: only then are menus set line by line. */
  const [chosen, setChosen] = useState(false);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const [panelsHeight, setPanelsHeight] = useState<number | "auto">("auto");
  const menu = menus[active] ?? menus[0]!;

  // The panels' frame follows their measured height. On desktop all four
  // share one grid cell, so it never changes; below lg only the chosen menu
  // takes space and the frame eases to its height instead of jumping (and
  // a short menu no longer leaves the longest one's height empty).
  useEffect(() => {
    const el = panelsRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setPanelsHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const select = (i: number, focus = false) => {
    const next = (i + menus.length) % menus.length;
    setActive(next);
    setChosen(true);
    if (focus) tabs.current[next]?.focus();
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowDown: active + 1,
      ArrowLeft: active - 1,
      ArrowUp: active - 1,
      Home: 0,
      End: menus.length - 1,
    };
    const to = keys[event.key];
    if (to === undefined) return;
    event.preventDefault();
    select(to, true);
  };

  /** "Next" sits below a long menu: bring the selector back into view. */
  const next = () => {
    select(active + 1);
    const list = listRef.current;
    if (list && list.getBoundingClientRect().top < 0)
      list.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <section
      id={menusSection.id}
      aria-labelledby="menus-title"
      className="relative bg-stage text-cream"
    >
      <div className="mx-auto max-w-(--aurel-max-width) px-(--aurel-gutter) py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <div data-header-clear="" className="lg:col-span-7">
            <p className="eyebrow text-persimmon">{menusSection.eyebrow}</p>
            <Heading
              id="menus-title"
              lines={menusSection.title}
              className="mt-5 text-[clamp(3.25rem,1.4rem+6.6vw,9.5rem)]"
            />
          </div>
          <p className="max-w-md text-base leading-relaxed text-cream/80 lg:col-span-4 lg:col-start-9 lg:pb-3 lg:text-lg">
            {menusSection.lede}
          </p>
        </div>

        {/* Menu selector */}
        <div ref={listRef} className="mt-12 scroll-mt-6 lg:mt-16">
          <p
            id={`${base}-label`}
            className="mb-3 flex items-center justify-between text-xs font-semibold tracking-[0.16em] text-ash uppercase"
          >
            <span>Choose a menu</span>
            <span aria-hidden="true" className="tabular-nums">
              {menu.number} / {String(menus.length).padStart(2, "0")}
            </span>
          </p>
          <div
            role="tablist"
            aria-labelledby={`${base}-label`}
            onKeyDown={onKey}
            data-header-clear=""
            className="grid grid-cols-2 gap-1.5 rounded-[1.6rem] bg-smoke/70 p-1.5 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] lg:grid-cols-4 lg:rounded-[2rem] lg:p-2"
          >
            {menus.map((item, i) => {
              const selected = i === active;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  id={`${base}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${base}-panel-${i}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  className={cn(
                    "group relative isolate flex min-h-16 items-center gap-3 rounded-[1.2rem] px-3 py-2.5 text-left transition-colors duration-500 ease-aurel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon sm:min-h-20 sm:px-3.5 lg:rounded-[1.5rem] lg:px-4 lg:py-3",
                    selected
                      ? "text-stage"
                      : "text-cream/70 hover:bg-cream/[0.06] hover:text-cream",
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId={`${base}-pill`}
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-[inherit] bg-cream shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)]"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 34 }
                      }
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative hidden size-11 shrink-0 overflow-hidden rounded-full transition-[box-shadow,opacity] duration-500 sm:block lg:size-12",
                      selected
                        ? "shadow-[0_0_0_2px_var(--aurel-persimmon)]"
                        : "opacity-70 group-hover:opacity-100",
                    )}
                  >
                    <Photo image={item.images[0]} sizes="3rem" fill alt="" />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block font-display text-xs font-bold tracking-[0.16em] [font-stretch:75%] tabular-nums transition-colors duration-500",
                        selected ? "text-persimmon-deep" : "text-ash",
                      )}
                    >
                      {item.number}
                    </span>
                    <span className="mt-0.5 block font-display text-[clamp(1.2rem,0.9rem+1.1vw,1.9rem)] leading-[0.95] font-bold uppercase [font-stretch:75%]">
                      {item.name}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "ml-auto hidden size-8 shrink-0 items-center justify-center rounded-full transition-all duration-500 ease-aurel lg:flex",
                      selected
                        ? "bg-persimmon text-stage"
                        : "text-cream/50 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] group-hover:text-cream",
                    )}
                  >
                    <Arrow />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* The spread */}
        <div
          data-reveal=""
          className={cn(
            "menu-spread mt-4 overflow-clip rounded-[1.75rem] transition-colors duration-700 lg:mt-5 lg:rounded-[2.25rem]",
            `menu-tone-${menu.tone}`,
          )}
        >
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* Photographs */}
            {/* Sticky on desktop at a fixed portrait height: the photograph is
                never stretched to the menu's height, and stays in view. */}
            <div className="relative aspect-[4/3] overflow-clip sm:aspect-[16/10] lg:sticky lg:top-0 lg:aspect-auto lg:h-[min(52rem,100svh)] lg:self-start">
              <AnimatePresence initial={false}>
                <motion.div
                  key={menu.id}
                  className="absolute inset-0"
                  // `animate` is the same in both modes: with AnimatePresence
                  // initial={false} it is what the server renders, so it must
                  // not depend on reduced motion. Only `initial` differs: a
                  // wipe, or (reduced motion) a fade.
                  initial={
                    reduceMotion
                      ? { opacity: 0, clipPath: "inset(0% 0% 0% 0%)" }
                      : { opacity: 1, clipPath: "inset(0% 100% 0% 0%)" }
                  }
                  animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: reduceMotion ? 0.2 : 0.9, ease: wipe }}
                >
                  <motion.div
                    className="absolute inset-0"
                    initial={reduceMotion ? false : { scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.4, ease }}
                  >
                    <Photo
                      image={menu.images[0]}
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      fill
                      quality={90}
                    />
                  </motion.div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_14_12/0.5),transparent_40%)]"
                  />
                  {/* Detail: a second supporting photograph */}
                  <motion.div
                    aria-hidden="true"
                    className="absolute right-5 bottom-5 hidden aspect-square w-[30%] max-w-[13rem] overflow-hidden rounded-full border-[5px] border-(--tone-bg) sm:block lg:right-7 lg:bottom-7"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease, delay: reduceMotion ? 0 : 0.4 }}
                  >
                    <Photo image={menu.images[1]} sizes="14rem" fill alt="" />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
              <p className="absolute top-4 left-4 z-10 rounded-full bg-stage/60 px-3 py-1 text-xs leading-snug text-cream/90 backdrop-blur-sm lg:top-5 lg:left-5">
                Illustrative photography
              </p>
            </div>

            {/* The printed menus: one grid cell, the longest sets the height. */}
            <div className="relative flex flex-col p-6 sm:p-10 lg:p-14 xl:px-16">
              {/* Keeps the floating header off the menu's number, name and introduction. */}
              <div
                data-header-clear=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-72"
              />
              <motion.div
                initial={false}
                animate={{ height: panelsHeight }}
                transition={{ duration: reduceMotion ? 0 : 0.6, ease }}
                className="overflow-clip [overflow-clip-margin:1rem]"
              >
                <div ref={panelsRef} className="grid">
                  {menus.map((item, i) => {
                    const shown = i === active;
                    return (
                      <div
                        key={item.id}
                        id={`${base}-panel-${i}`}
                        role="tabpanel"
                        aria-labelledby={`${base}-tab-${i}`}
                        aria-hidden={shown ? undefined : true}
                        inert={!shown}
                        tabIndex={shown ? 0 : -1}
                        className={cn(
                          "[grid-area:1/1] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-(--tone-accent)",
                          !shown && "max-lg:hidden lg:invisible",
                        )}
                      >
                        <MenuCard
                          key={shown ? `on-${item.id}` : item.id}
                          menu={item}
                          animated={shown && chosen}
                        />
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              <div className="mt-10 flex flex-col gap-6 border-t border-(--tone-line) pt-8 lg:mt-12">
                <p className="max-w-lg text-sm leading-relaxed text-(--tone-muted)">
                  {menusSection.dietaryNote} {menusSection.imageNote}
                </p>
                <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                  <Magnetic>
                    <button
                      type="button"
                      className="btn menu-cta"
                      onClick={() =>
                        requestEnquiry({ kind: "private-dining", menu: menu.name })
                      }
                    >
                      <span>{menusSection.cta}</span>
                      <Arrow />
                    </button>
                  </Magnetic>
                  <button
                    type="button"
                    onClick={next}
                    className="link-draw text-sm font-semibold text-(--tone-fg)"
                  >
                    Next: {menus[(active + 1) % menus.length]!.name} <Arrow />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

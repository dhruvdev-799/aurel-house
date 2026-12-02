"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { brand } from "@/config/brand";
import type { ImageKey } from "@/content/images";
import { Photo } from "@/components/media/photo";

/** Preview photograph per navigation item (by href). */
const previews: Record<string, ImageKey> = {
  "/#repertoire": "tieredCelebrationCake",
  "/#occasions": "dessertTable",
  "/#about": "handsKneading",
  "/#gallery": "milleFeuille",
  "/#quote": "platedDessertDark",
};

const ease = [0.76, 0, 0.24, 1] as const;

/**
 * Full-screen "programme". Opens as a two-layer curtain (persimmon, then
 * stage) dropping from the top. Large links rise in; on desktop, hovering a
 * link brings its photograph up beside the list. Locks scroll, closes on
 * Escape or any link, and moves focus into the menu.
 */
export function ProgrammeMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  const firstLink = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState<string>(brand.navigation[0]!.href);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("scroll-locked");
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => firstLink.current?.focus(), 300);
    return () => {
      document.documentElement.classList.remove("scroll-locked");
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  const { email, phone, area } = brand.contact;
  const curtain = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { clipPath: "inset(0% 0% 100% 0%)" },
        animate: { clipPath: "inset(0% 0% 0% 0%)" },
        exit: { clipPath: "inset(100% 0% 0% 0%)" },
      };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="programme"
          id="programme"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-40"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 0.8 } }}
        >
          {/* Signature layer leads the curtain */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-persimmon"
            {...curtain}
            transition={{ duration: 0.7, ease }}
          />
          <motion.div
            className="absolute inset-0 overflow-y-auto bg-stage text-cream"
            {...curtain}
            transition={{ duration: 0.7, ease, delay: reduceMotion ? 0 : 0.08 }}
          >
            <div className="mx-auto grid min-h-full max-w-(--aurel-max-width) grid-cols-1 gap-10 px-(--aurel-gutter) pt-28 pb-10 lg:grid-cols-12">
              <nav aria-label="Menu" className="lg:col-span-7">
                <ul>
                  {brand.navigation.map((item, i) => (
                    <li key={item.href} className="overflow-hidden">
                      <motion.div
                        initial={reduceMotion ? false : { y: "105%" }}
                        animate={{ y: "0%" }}
                        transition={{
                          duration: 0.9,
                          ease: [0.16, 1, 0.3, 1],
                          delay: 0.35 + i * 0.06,
                        }}
                      >
                        <Link
                          ref={i === 0 ? firstLink : undefined}
                          href={item.href}
                          onClick={onClose}
                          onPointerEnter={() => setHovered(item.href)}
                          onFocus={() => setHovered(item.href)}
                          className="group flex items-baseline gap-4 py-1 font-display text-[clamp(3rem,1.2rem+8vw,8.5rem)] leading-[0.92] font-bold uppercase [font-stretch:75%]"
                        >
                          <span className="transition-[color,transform] duration-500 ease-aurel group-hover:translate-x-3 group-hover:text-persimmon group-focus-visible:text-persimmon">
                            {item.label}
                          </span>
                        </Link>
                      </motion.div>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="relative hidden lg:col-span-4 lg:col-start-9 lg:block">
                <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-stage">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={hovered}
                      className="absolute inset-0"
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Photo
                        image={previews[hovered] ?? "chocolateDark"}
                        sizes="30vw"
                        fill
                        eager
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <motion.div
                className="flex flex-col gap-6 border-t border-line-dark pt-8 sm:flex-row sm:items-end sm:justify-between lg:col-span-12"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                <div className="text-sm text-ash">
                  <p className="text-cream">{brand.descriptor}</p>
                  {area ? <p>{area}</p> : null}
                  {email ? (
                    <a href={`mailto:${email}`} className="link-draw text-cream">
                      {email}
                    </a>
                  ) : null}
                  {phone ? (
                    <a
                      href={`tel:${phone.replace(/\s+/g, "")}`}
                      className="link-draw ml-6 text-cream"
                    >
                      {phone}
                    </a>
                  ) : null}
                </div>
                <Link
                  href={brand.enquiry.href}
                  onClick={onClose}
                  className="btn btn-signature"
                >
                  <span>Request a quotation</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

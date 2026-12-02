"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { brand } from "@/config/brand";
import { Magnetic } from "@/components/interactive/magnetic";
import { ProgrammeMenu } from "@/components/layout/programme-menu";
import { cn } from "@/lib/utils";

/** Link whose label rolls up to a persimmon copy on hover. */
function RollLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="group relative block overflow-hidden py-2 text-sm">
      <span className="block transition-transform duration-500 ease-aurel group-hover:-translate-y-full group-focus-visible:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-full block py-2 text-persimmon transition-transform duration-500 ease-aurel group-hover:-translate-y-full group-focus-visible:-translate-y-full"
      >
        {label}
      </span>
    </Link>
  );
}

/**
 * Header. At the top of the page it is an open bar over the hero; once the
 * page scrolls it condenses into a floating capsule, hides while reading
 * downwards and returns on any upward scroll. The Menu button opens the
 * full-screen programme.
 */
export function SiteHeader() {
  const reduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(!open && y > previous && y > window.innerHeight * 0.6);
  });

  useEffect(() => {
    const frame = requestAnimationFrame(() => setScrolled(window.scrollY > 40));
    return () => cancelAnimationFrame(frame);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const compact = scrolled && !open;

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4"
        initial={false}
        animate={{ y: hidden && !reduceMotion ? "-120%" : "0%" }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className={cn(
            "mx-auto flex items-center justify-between gap-6 rounded-full transition-[max-width,background-color,padding,box-shadow] duration-700 ease-aurel",
            compact
              ? "max-w-5xl bg-stage/80 py-2 pr-2 pl-5 shadow-[inset_0_0_0_1px_var(--aurel-line-dark)] backdrop-blur-md"
              : // Open bar over the hero: a soft shadow keeps type legible on any photograph.
                "max-w-(--aurel-max-width) bg-transparent px-2 py-3 [text-shadow:0_1px_14px_rgb(18_14_12/0.55)] sm:px-5",
          )}
        >
          <Link
            href="/"
            className="relative z-10 flex items-center gap-2 font-display text-xl leading-none font-extrabold tracking-[-0.01em] uppercase [font-stretch:75%] sm:text-2xl"
            aria-label={`${brand.name}, home`}
            onClick={() => open && setOpen(false)}
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-persimmon" />
            {brand.wordmark}
          </Link>

          <nav
            aria-label="Primary"
            className={cn(
              "hidden transition-opacity duration-300 lg:block",
              open && "pointer-events-none opacity-0",
            )}
          >
            <ul className="flex items-center gap-8">
              {brand.navigation.map((item) => (
                <li key={item.href}>
                  <RollLink href={item.href} label={item.label} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="relative z-10 flex items-center gap-2">
            <Magnetic className="hidden sm:inline-flex">
              <Link
                href={brand.enquiry.href}
                className="btn btn-signature min-h-11 px-5 text-xs"
              >
                <span>{brand.enquiry.label}</span>
              </Link>
            </Magnetic>
            <button
              ref={toggleRef}
              type="button"
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-full px-4 text-xs font-semibold tracking-[0.12em] uppercase transition-colors duration-500 hover:bg-cream hover:text-stage hover:[text-shadow:none]",
                compact
                  ? "shadow-[inset_0_0_0_1px_var(--aurel-line-dark)]"
                  : "bg-stage/35 shadow-[inset_0_0_0_1px_rgb(243_238_230/0.38)] backdrop-blur-sm",
              )}
              aria-expanded={open}
              aria-controls="programme"
              onClick={() => setOpen((value) => !value)}
            >
              <span>{open ? "Close" : "Menu"}</span>
              <span aria-hidden="true" className="relative block h-2.5 w-4">
                <span
                  className={cn(
                    "absolute left-0 h-px w-4 bg-current transition-transform duration-500 ease-aurel",
                    open ? "top-1 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-px w-4 bg-current transition-transform duration-500 ease-aurel",
                    open ? "top-1 -rotate-45" : "top-2",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <ProgrammeMenu open={open} onClose={close} />
    </>
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** True only for the very first render of the app (the hero has its own curtain). */
let firstRender = true;

/**
 * Page transition. `template.tsx` remounts on every navigation, so each new
 * page enters behind a persimmon curtain that lifts away. The first load is
 * skipped: the homepage hero performs its own curtain.
 */
export default function Template({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [skip] = useState(() => firstRender);
  useEffect(() => {
    firstRender = false;
  }, []);

  if (skip || reduceMotion) return <>{children}</>;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] bg-persimmon"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
      >
        {children}
      </motion.div>
    </>
  );
}

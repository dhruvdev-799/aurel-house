"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const QUERY =
  "(pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)";

type Mode = "default" | "link" | "label";

/**
 * Desktop custom cursor: a persimmon point that tracks exactly, and a ring
 * that follows on a spring. Over links the ring tightens; over anything with
 * `data-cursor="Label"` it opens into a disc carrying that label.
 * Mounted only for fine pointers on large screens without reduced motion.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("default");
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 });

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      const target = event.target as Element | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        setMode("label");
        setLabel(labelled.dataset.cursor ?? "");
      } else if (target?.closest("a, button, [role='button'], label, select")) {
        setMode("link");
      } else {
        setMode("default");
      }
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const ringSize = mode === "label" ? 92 : mode === "link" ? 46 : 30;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <motion.div
        className="absolute top-0 left-0 rounded-full bg-persimmon"
        style={{ x, y, translateX: "-50%", translateY: "-50%", width: 6, height: 6 }}
        animate={{ opacity: visible && mode !== "label" ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center rounded-full border border-solid text-[0.6875rem] font-semibold tracking-[0.12em] uppercase"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: visible ? 1 : 0,
          backgroundColor: mode === "label" ? "rgb(228 87 46 / 1)" : "rgb(228 87 46 / 0)",
          borderColor: mode === "label" ? "rgb(228 87 46 / 0)" : "rgb(228 87 46 / 0.8)",
          color: "rgb(18 14 12)",
        }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        {mode === "label" ? label : null}
      </motion.div>
    </div>
  );
}

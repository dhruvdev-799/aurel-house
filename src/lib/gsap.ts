"use client";

/**
 * Single entry point for GSAP. Import gsap, ScrollTrigger and useGSAP from
 * here (never directly from "gsap") so plugins are registered exactly once.
 *
 * Usage inside a client component:
 *
 *   const scope = useRef<HTMLDivElement>(null);
 *   useGSAP(() => {
 *     gsap.from(".item", { y: 40, opacity: 0, scrollTrigger: ".item" });
 *   }, { scope });
 *
 * useGSAP reverts all animations and ScrollTriggers on unmount.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
}

export { gsap, ScrollTrigger, useGSAP };

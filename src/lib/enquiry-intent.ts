/**
 * A tiny bridge so any product sheet or occasion can pre-fill the quotation
 * form and bring it into view, without shared React state across sections.
 */
import type { EnquiryIntent } from "@/content/home";

const EVENT = "aurel:enquire";

export function requestEnquiry(intent: EnquiryIntent) {
  window.dispatchEvent(new CustomEvent<EnquiryIntent>(EVENT, { detail: intent }));
  const target = document.getElementById("quote");
  if (target) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
}

export function onEnquiryRequest(handler: (intent: EnquiryIntent) => void) {
  const listener = (event: Event) =>
    handler((event as CustomEvent<EnquiryIntent>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

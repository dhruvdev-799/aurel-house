/**
 * A tiny bridge so any product sheet or pathway can pre-fill the enquiry
 * form and bring it into view, without shared React state across sections.
 */
import type { EnquiryIntent } from "@/content/home";
import { brand } from "@/config/brand";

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

/** wa.me link for the configured business number, or null when not configured. */
export function whatsappLink(
  message = "Hello Aurel House, I would like to make an enquiry.",
) {
  const number = brand.contact.whatsapp.replace(/\D/g, "");
  if (number.length < 8) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** mailto link for the configured business email, or null when not configured. */
export function emailLink(subject = "Enquiry", body = "") {
  const email = brand.contact.email;
  if (!email) return null;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

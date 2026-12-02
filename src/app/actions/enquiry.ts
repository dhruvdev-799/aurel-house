"use server";

import { readEnquiry, validateEnquiry, type EnquiryState } from "@/lib/enquiry";
import { deliverEnquiry } from "@/lib/enquiry-delivery";

/** Submissions faster than this after the form loaded are treated as bots. */
const MIN_FILL_MS = 2500;

/**
 * Receives the enquiry form: spam checks, full validation, then delivery.
 * It only reports "sent" when a delivery channel confirmed success.
 */
export async function submitEnquiry(
  _prev: EnquiryState,
  form: FormData,
): Promise<EnquiryState> {
  const values = readEnquiry(form);

  // Spam protection: hidden honeypot field + minimum fill time.
  const honeypot = String(form.get("company") ?? "");
  const startedAt = Number(form.get("startedAt") ?? 0);
  if (honeypot || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    console.warn("[enquiry] rejected as likely spam");
    return { status: "failed", values };
  }

  const errors = validateEnquiry(values);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors, values };

  const result = await deliverEnquiry(values);
  if (result.status === "sent") return { status: "sent", values };
  if (result.status === "unconfigured") {
    console.warn("[enquiry] no delivery channel configured; enquiry not delivered.");
  }
  return { status: result.status, values };
}

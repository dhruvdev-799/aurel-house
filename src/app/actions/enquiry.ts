"use server";

import { readEnquiry, validateEnquiry, type EnquiryState } from "@/lib/enquiry";

/**
 * Receives the enquiry form. Validates on the server, then forwards the
 * enquiry as JSON to `ENQUIRY_WEBHOOK_URL` (any form/email service that
 * accepts a webhook: Formspree, Make, Zapier, a Resend route, a CRM).
 *
 * Until that variable is set, the action reports a clear failure rather
 * than pretending the enquiry was sent.
 */
export async function submitEnquiry(
  _prev: EnquiryState,
  form: FormData,
): Promise<EnquiryState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(form.get("company") ?? "").length > 0) return { status: "sent" };

  const values = readEnquiry(form);
  const errors = validateEnquiry(values);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors, values };

  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhook) {
    console.warn("[enquiry] ENQUIRY_WEBHOOK_URL is not set; enquiry not delivered.");
    return {
      status: "failed",
      message: "Online enquiries are not connected yet. Your details have not been sent.",
      values,
    };
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...values, submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Webhook responded ${response.status}`);
    return { status: "sent" };
  } catch (error) {
    console.error("[enquiry] delivery failed", error);
    return {
      status: "failed",
      message: "Something went wrong sending your enquiry. Please try again in a moment.",
      values,
    };
  }
}

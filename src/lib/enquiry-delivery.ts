/**
 * Server-side enquiry delivery. Configured entirely by environment variables
 * (never committed; see .env.example):
 *
 *   Email via Resend (HTTPS API, no SDK dependency)
 *     RESEND_API_KEY        API key
 *     ENQUIRY_TO_EMAIL      where enquiries are delivered
 *     ENQUIRY_FROM_EMAIL    a sender on a domain verified with Resend
 *
 *   Webhook (Formspree, Make, Zapier, a CRM…)
 *     ENQUIRY_WEBHOOK_URL   receives the enquiry as JSON
 *
 * Resend is used when it is fully configured; otherwise the webhook. The
 * enquiry counts as delivered only when that channel confirms success.
 */
import { summariseEnquiry, type EnquiryValues } from "@/lib/enquiry";

export type DeliveryResult =
  { status: "sent"; via: string[] } | { status: "unconfigured" | "failed" };

const TIMEOUT = 10_000;

async function sendEmail(values: EnquiryValues): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (!key || !to || !from) return false;

  const kind = values.path === "order" ? "Order" : "Event";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: values.email,
      subject: `New ${kind.toLowerCase()} enquiry from ${values.name}`,
      text: summariseEnquiry(values),
    }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`Resend responded ${response.status}`);
  return true;
}

async function sendWebhook(values: EnquiryValues): Promise<boolean> {
  const url = process.env.ENQUIRY_WEBHOOK_URL;
  if (!url) return false;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...values,
      summary: summariseEnquiry(values),
      submittedAt: new Date().toISOString(),
    }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`Webhook responded ${response.status}`);
  return true;
}

export function deliveryConfigured() {
  const email = Boolean(
    process.env.RESEND_API_KEY &&
    process.env.ENQUIRY_TO_EMAIL &&
    process.env.ENQUIRY_FROM_EMAIL,
  );
  return email || Boolean(process.env.ENQUIRY_WEBHOOK_URL);
}

export async function deliverEnquiry(values: EnquiryValues): Promise<DeliveryResult> {
  if (!deliveryConfigured()) return { status: "unconfigured" };
  try {
    if (await sendEmail(values)) return { status: "sent", via: ["email"] };
    if (await sendWebhook(values)) return { status: "sent", via: ["webhook"] };
  } catch (error) {
    console.error("[enquiry] delivery failed", error);
  }
  return { status: "failed" };
}

/**
 * Enquiry schema shared by the client (per-step checks) and the server
 * (authoritative validation). Pure functions only — safe in both bundles.
 */

export type EnquiryPath = "order" | "event";

export const FIELDS = [
  "path",
  // Product / individual order
  "orderCategory",
  "product",
  "quantity",
  "fulfilment",
  "allergens",
  // Event / catering quotation
  "eventType",
  "guests",
  "cuisine",
  "arrangement",
  "budget",
  // Shared
  "date",
  "location",
  "dietary",
  "name",
  "email",
  "phone",
  "details",
  "consent",
] as const;

export type EnquiryField = (typeof FIELDS)[number];
export type EnquiryValues = Record<EnquiryField, string>;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryErrors; values: EnquiryValues }
  | { status: "sent"; values: EnquiryValues }
  | { status: "unconfigured"; values: EnquiryValues }
  | { status: "failed"; values: EnquiryValues };

/** Which form step each field lives on (0 type · 1 details · 2 you). */
export const STEP_OF: Record<EnquiryField, 0 | 1 | 2> = {
  path: 0,
  orderCategory: 1,
  product: 1,
  quantity: 1,
  fulfilment: 1,
  allergens: 1,
  eventType: 1,
  guests: 1,
  cuisine: 1,
  arrangement: 1,
  budget: 1,
  date: 1,
  location: 1,
  dietary: 2,
  name: 2,
  email: 2,
  phone: 2,
  details: 2,
  consent: 2,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s-]{7,20}$/;
const LIMIT = 2000;

export function readEnquiry(form: FormData): EnquiryValues {
  const values = {} as EnquiryValues;
  for (const field of FIELDS)
    values[field] = String(form.get(field) ?? "")
      .trim()
      .slice(0, LIMIT);
  values.path = values.path === "event" ? "event" : "order";
  return values;
}

function isFutureOrToday(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${date}T00:00:00`) >= today;
}

/** Validate one step (client) or every step (server, `step` omitted). */
export function validateEnquiry(values: EnquiryValues, step?: 0 | 1 | 2): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const check = (field: EnquiryField, ok: boolean, message: string) => {
    if ((step === undefined || STEP_OF[field] === step) && !ok) errors[field] = message;
  };
  const isOrder = values.path === "order";

  if (isOrder) {
    check(
      "orderCategory",
      Boolean(values.orderCategory),
      "Choose the collection you are interested in.",
    );
    check(
      "fulfilment",
      Boolean(values.fulfilment),
      "Let us know if you would like collection or delivery.",
    );
    if (values.fulfilment === "Delivery") {
      check(
        "location",
        values.location.length >= 2,
        "Add the delivery town or postcode area.",
      );
    }
  } else {
    check("eventType", Boolean(values.eventType), "Choose the type of event.");
    check("location", values.location.length >= 2, "Add where the event will be.");
    check(
      "guests",
      /^\d{1,6}$/.test(values.guests) && Number(values.guests) > 0,
      "Enter an estimated number of guests, as a number.",
    );
  }
  check(
    "date",
    isFutureOrToday(values.date),
    isOrder
      ? "Choose the date you need it, today or later."
      : "Choose the event date, today or later.",
  );

  check("name", values.name.length >= 2, "Please tell us your name.");
  check(
    "email",
    EMAIL.test(values.email),
    "Enter an email address like name@example.com.",
  );
  check(
    "phone",
    !values.phone || PHONE.test(values.phone),
    "Enter a phone number using digits, spaces or +.",
  );
  check(
    "consent",
    values.consent === "yes",
    "Please confirm we may use these details to reply.",
  );

  return errors;
}

/** A plain-text summary used for email, webhooks and WhatsApp messages. */
export function summariseEnquiry(v: EnquiryValues): string {
  const rows: [string, string][] =
    v.path === "order"
      ? [
          ["Enquiry", "Product / individual order"],
          ["Collection", v.orderCategory],
          ["Creation", v.product],
          ["Quantity / portions", v.quantity],
          ["Date needed", v.date],
          ["Collection or delivery", v.fulfilment],
          ["Location", v.location],
          ["Dietary requirements", v.dietary],
          ["Allergens / questions", v.allergens],
        ]
      : [
          ["Enquiry", "Event / catering quotation"],
          ["Event type", v.eventType],
          ["Event date", v.date],
          ["Location", v.location],
          ["Estimated guests", v.guests],
          ["Food / cuisine", v.cuisine],
          ["Catering arrangement", v.arrangement],
          ["Dietary requirements", v.dietary],
          ["Approximate budget", v.budget],
        ];
  rows.push(
    ["Name", v.name],
    ["Email", v.email],
    ["Phone", v.phone],
    ["Details", v.details],
  );
  return rows
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

/**
 * Shared types, field configuration and validation for the enquiry form
 * (client + server). Each enquiry kind shows only the fields it needs.
 */

export const ENQUIRY_KINDS = [
  "order",
  "bespoke",
  "celebration",
  "party",
  "corporate",
  "christmas",
  "general",
] as const;
export type EnquiryKind = (typeof ENQUIRY_KINDS)[number];

export type EnquiryFields = {
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string;
  /** Product category (orders, bespoke, Christmas). */
  category: string;
  /** Event type (celebrations, corporate, Christmas). */
  eventType: string;
  date: string;
  location: string;
  guests: string;
  portions: string;
  cuisine: string;
  dietary: string;
  customisation: string;
  message: string;
};

export type FieldName = Exclude<keyof EnquiryFields, "kind">;

/** Which optional fields each enquiry kind shows, in display order. */
export const FIELDS_BY_KIND: Record<EnquiryKind, FieldName[]> = {
  order: ["category", "date", "portions", "customisation", "dietary"],
  bespoke: ["category", "date", "portions", "customisation", "dietary"],
  celebration: ["eventType", "date", "location", "guests", "cuisine", "dietary"],
  party: ["eventType", "date", "location", "guests", "cuisine", "dietary"],
  corporate: ["eventType", "date", "location", "guests", "cuisine", "dietary"],
  christmas: ["category", "date", "location", "guests", "portions", "dietary"],
  general: [],
};

export type EnquiryErrors = Partial<Record<keyof EnquiryFields, string>>;

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryErrors; values: Partial<EnquiryFields> }
  | { status: "sent" }
  | { status: "failed"; message: string; values: Partial<EnquiryFields> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = 4000;

export function readEnquiry(form: FormData): EnquiryFields {
  const get = (key: keyof EnquiryFields) => String(form.get(key) ?? "").trim();
  const kind = get("kind") as EnquiryKind;
  const values: EnquiryFields = {
    kind: ENQUIRY_KINDS.includes(kind) ? kind : "general",
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    category: get("category"),
    eventType: get("eventType"),
    date: get("date"),
    location: get("location"),
    guests: get("guests"),
    portions: get("portions"),
    cuisine: get("cuisine"),
    // Ticked requirements first, then anything written out.
    dietary: [
      form
        .getAll("dietaryNeeds")
        .map((value) => String(value).trim())
        .filter(Boolean)
        .join(", "),
      get("dietary"),
    ]
      .filter(Boolean)
      .join(". "),
    customisation: get("customisation"),
    message: get("message"),
  };
  // Drop fields that do not belong to this kind, so stale values never travel.
  const allowed = new Set<FieldName>([
    ...FIELDS_BY_KIND[values.kind],
    "name",
    "email",
    "phone",
    "message",
  ]);
  (Object.keys(values) as (keyof EnquiryFields)[]).forEach((key) => {
    if (key !== "kind" && !allowed.has(key)) values[key] = "";
  });
  return values;
}

/**
 * The rule for one field, given every value in the form (some rules depend
 * on the enquiry kind). Shared by the server and by the form's inline,
 * as-you-go validation, so both always agree.
 */
export function fieldError(
  name: keyof EnquiryFields,
  values: EnquiryFields,
): string | undefined {
  const fields = FIELDS_BY_KIND[values.kind];
  const value = values[name];
  switch (name) {
    case "name":
      return value.length < 2 ? "Please tell us your name." : undefined;
    case "email":
      return EMAIL.test(value) ? undefined : "Please enter a valid email address.";
    case "phone":
      return value && !/^[\d\s()+-]{7,20}$/.test(value)
        ? "Please enter a valid phone number, or leave it blank."
        : undefined;
    case "category":
      return fields.includes("category") && !value
        ? "Please choose what you would like."
        : undefined;
    case "eventType":
      return fields.includes("eventType") && !value
        ? "Please choose the type of event."
        : undefined;
    case "guests":
      return value && !/^\d{1,5}$/.test(value)
        ? "Please enter the number of guests as a number."
        : undefined;
    case "date":
      return value && value < new Date().toISOString().slice(0, 10)
        ? "Please choose a date in the future."
        : undefined;
    case "message":
      // A general enquiry is only its message; others need nothing more.
      if (values.kind === "general" && value.length < 10)
        return "Please tell us a little about your enquiry.";
      return value.length > MAX ? "Please keep this under 4,000 characters." : undefined;
    case "customisation":
    case "dietary":
    case "cuisine":
    case "location":
      return value.length > MAX ? "Please keep this under 4,000 characters." : undefined;
    default:
      return undefined;
  }
}

export function validateEnquiry(values: EnquiryFields): EnquiryErrors {
  const errors: EnquiryErrors = {};
  (Object.keys(values) as (keyof EnquiryFields)[]).forEach((name) => {
    const message = fieldError(name, values);
    if (message) errors[name] = message;
  });
  return errors;
}

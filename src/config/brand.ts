/**
 * AUREL HOUSE — central brand configuration.
 *
 * The single source of truth for brand identity, contact details and
 * navigation. Components read from here rather than hard-coding brand
 * strings. Page copy lives in `src/content/`.
 *
 * Visual tokens (colour, spacing, type scale, easing) live in
 * `src/styles/tokens.css`.
 *
 * Values marked `TODO(brand)` must be supplied by the client. Empty contact
 * and social values are hidden from the site automatically — never invent them.
 */

import { env } from "@/lib/env";

export type NavItem = { label: string; href: string };

export const brand = {
  name: "Aurel House",
  legalName: "Aurel House", // TODO(brand): registered company name
  wordmark: "AUREL HOUSE",
  descriptor: "Culinary Creations & Bespoke Events",
  description:
    "Celebration cakes, patisserie, bakery and cuisine made to order, with bespoke catering for private celebrations, corporate events, festivals and functions.",
  locale: "en_GB", // TODO(brand): confirm locale
  language: "en-GB",
  url: env.siteUrl,

  /** Experience figure used across the site. Confirm with the client. */
  yearsExperience: 30,

  contact: {
    email: "" as string, // TODO(brand)
    phone: "" as string, // TODO(brand)
    /**
     * WhatsApp business number, international format, digits only. Read from
     * NEXT_PUBLIC_WHATSAPP_NUMBER (see .env.example); the WhatsApp option
     * stays hidden until it is set. Never use a placeholder number.
     */
    whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "") as string,
    /** Service area or town, e.g. "London & the South East". */
    area: "" as string, // TODO(brand)
  },

  social: {
    instagram: "" as string, // TODO(brand): full URL
    facebook: "" as string, // TODO(brand): full URL
  },

  /**
   * Primary navigation. Anchors point at homepage sections until dedicated
   * pages are built — then change each href to its route.
   */
  navigation: [
    { label: "Creations", href: "/#repertoire" },
    { label: "Events", href: "/#occasions" },
    { label: "Our Story", href: "/#story" },
    { label: "Gallery", href: "/#gallery" },
    { label: "Contact", href: "/#quote" },
  ] satisfies NavItem[],

  enquiry: { label: "Request a quote", href: "/#quote" } satisfies NavItem,

  /** Browser UI colour (address bar on mobile). Mirrors --aurel-stage. */
  themeColor: "#120e0c",
} as const;

export type Brand = typeof brand;

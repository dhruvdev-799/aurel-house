/**
 * Testimonials — the ONE place review content lives.
 *
 *  - `approved`: real reviews, in the client's own words, published with
 *    their permission. When this list has entries, it is always what shows.
 *  - `preview`: FICTIONAL entries for local design review only. Invented
 *    people and words — not customers, not reviews, no ratings, nothing
 *    verified. Never published on the live site (see `selectTestimonials`).
 *
 * To launch with real reviews: add them to `approved` (same shape), then
 * delete `preview`. Nothing else needs to change.
 */

import type { ImageKey } from "@/content/images";
import type { Line } from "@/content/home";

export type Testimonial = {
  /** The review, exactly as approved. Shown in up to five lines. */
  quote: string;
  /** As the client wants to be named, e.g. "Hannah R.". */
  name: string;
  /** What they ordered, under the name, e.g. "Three-tier wedding cake". */
  order?: string;
  /** e.g. "June 2026". */
  date?: string;
  /** The category, at the foot of the card, e.g. "Weddings". */
  category: string;
  /**
   * The customer's own portrait, used with their permission (file under
   * /public/images/reviews/). Without one, the card shows their initials in
   * the same frame.
   */
  portrait?: { src: string; alt: string };
  /** A photograph of the order (registry key), shown in the card's image band. */
  image?: ImageKey;
  /** Only when the client gave a rating in their own review (1–5). */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Only when genuinely verified, e.g. "Verified order". */
  verified?: string;
};

export const testimonialsSection = {
  id: "testimonials",
  title: [
    [{ text: "Words from" }],
    [{ text: "the table", accent: true }],
  ] satisfies Line[],
  lede: "Every celebration has its own story. We're grateful to be part of the moments our creations help bring together.",
};

/** Real, client-approved reviews. Empty until the client supplies them. */
export const approved: Testimonial[] = [];

/**
 * PREVIEW ONLY — FICTIONAL. Not real people, not real reviews: no ratings,
 * nothing verified, and no real person's face (initials stand in for the
 * portrait). For judging the design only.
 */
export const PREVIEW_ONLY = true as const;
export const preview: Testimonial[] = [
  {
    quote:
      "We wanted something that felt like us rather than a catalogue cake. The finished piece was quieter and more beautiful than anything we had pictured.",
    name: "Eleanor M.",
    order: "Anniversary cake",
    date: "May 2026",
    category: "Celebration cake",
    image: "chocolateTorte",
  },
  {
    quote:
      "From the first tasting to the cutting, every conversation was calm and clear. Guests were still asking about the cake at breakfast the next morning.",
    name: "Daniel & Amira",
    order: "Four-tier wedding cake",
    date: "June 2026",
    category: "Wedding cake",
    image: "tieredCelebrationCake",
  },
  {
    quote:
      "Our daughter asked for berries and nothing too sweet. It was gone before the candles had cooled, and she still talks about it.",
    name: "Hannah R.",
    order: "Seventh birthday cake",
    date: "March 2026",
    category: "Birthday cake",
    image: "berryCheesecake",
  },
  {
    quote:
      "Three generations around one table and everyone found something they loved. The sharing boards meant we could actually sit with our guests.",
    name: "The Okafor family",
    order: "Grazing boards for forty",
    date: "April 2026",
    category: "Private celebration",
    image: "grazingBoard",
  },
  {
    quote:
      "Canapés for eighty, set out on time and beautifully. The evening looked effortless, which for our team it really was.",
    name: "Sofia L.",
    order: "Client reception",
    date: "February 2026",
    category: "Corporate catering",
    image: "canapeSelection",
  },
  {
    quote:
      "The mince pies have quietly become part of our office Christmas. Warm, generous, and gone by eleven every time.",
    name: "Tom W.",
    order: "Office festive bakes",
    date: "December 2025",
    category: "Christmas order",
    image: "mincePies",
  },
];

/**
 * The production switch.
 *
 *  - Approved reviews exist → show them. Always.
 *  - Otherwise, outside production builds (local development) → show the
 *    fictional preview, so the finished design can be reviewed.
 *  - A production build shows the preview ONLY when TESTIMONIALS_PREVIEW=1
 *    is set (for a private staging link). Never set it on the live site.
 *  - Otherwise → nothing; the section is not rendered.
 */
export function selectTestimonials(): { items: Testimonial[]; isPreview: boolean } {
  if (approved.length > 0) return { items: approved, isPreview: false };
  const allowPreview =
    process.env.NODE_ENV !== "production" || process.env.TESTIMONIALS_PREVIEW === "1";
  return allowPreview
    ? { items: preview, isPreview: true }
    : { items: [], isPreview: false };
}

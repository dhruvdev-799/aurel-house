/**
 * The chef — biography and career, exactly as supplied by the client.
 *
 * Rules (this is a real person's career):
 *  - No invented dates, titles, awards, employers or periods.
 *  - No claim that a named chef employed, trained or mentored the chef. The
 *    client's notes name chefs associated with two kitchens; they are kept
 *    in `association` and shown ONLY once `associationConfirmed` is true.
 *  - Anything unclear carries `confirm` notes and is listed in
 *    CONTENT-VERIFICATION.md at the project root.
 */

import { brand } from "@/config/brand";
import type { ImageKey } from "@/content/images";
import type { Line } from "@/content/home";

export type CareerEntry = {
  id: string;
  /** Role, as supplied. */
  role: string;
  /** Kitchen(s), as supplied. Each string renders as its own line. */
  venues: string[];
  /** Chef associated with the kitchen, per the client's notes. Hidden until confirmed. */
  association?: string;
  associationConfirmed?: boolean;
  /** Plain-language note of what must be confirmed (never rendered). */
  confirm?: string;
  image: ImageKey;
};

const years = brand.yearsExperience;

export const chef = {
  id: "chef",
  eyebrow: "The chef",
  title: [
    [{ text: "Thirty years" }],
    [{ text: "of " }, { text: "kitchens", accent: true }],
  ] satisfies Line[],
  /**
   * CONFIRM: the chef's name is not yet supplied. Leave empty to keep the
   * profile unnamed; once given, it is shown above the biography.
   */
  name: "" as string,
  lede: `${brand.name} is led by a chef with more than ${years} years in professional kitchens, including established restaurants and hotels in London.`,
  body: [
    "That career has moved between the savoury kitchen, the pastry section and large-scale event work: running a kitchen as head chef, working the pastry section of a fine-dining restaurant, and cooking for functions in well-known London event spaces.",
    `${brand.name} brings all of it to one table. A dinner can open with bread from the oven and close with a plated dessert, and the menu in between is written for the people sitting down to it.`,
  ],
  /** Shown as small labels under the biography. */
  disciplines: [
    "Head chef",
    "Pastry chef",
    "Event chef",
    "Fine dining",
    "Patisserie",
    "Private dining",
  ],
  portrait: "chefHands" as ImageKey,
  detail: "pipingDetail" as ImageKey,
  /** Honest label for stand-in photography in this section. */
  imageNote: "Illustrative photography",
  careerTitle: "Kitchens",
  careerLede: "Roles held in London restaurants, hotels and event venues.",
  career: [
    {
      id: "bill-the-butcher",
      role: "Head chef",
      venues: ["Bill the Butcher", "Lyndsey House"],
      association: "Hasip Mertsoy",
      associationConfirmed: false,
      confirm:
        "Confirm the exact names and spelling of 'Bill the Butcher' and 'Lyndsey House' (possibly 'Lindsey House'), how the two relate, and whether — and how — chef Hasip Mertsoy should be mentioned.",
      image: "lambPlate",
    },
    {
      id: "maze",
      role: "Pastry chef",
      venues: ["Maze", "Gordon Ramsay"],
      association: "Jason Atherton",
      associationConfirmed: false,
      confirm:
        "Confirm the wording 'Maze, Gordon Ramsay' (e.g. 'Maze, Gordon Ramsay restaurants') and whether chef Jason Atherton may be named, and in what words.",
      image: "platedDessertDark",
    },
    {
      id: "events",
      role: "Event chef",
      venues: ["The Savoy", "Landmark", "Home House"],
      confirm:
        "Confirm whether 'Landmark' is The Landmark London hotel, and that the role title 'Event chef' applies to all three venues.",
      image: "banquetSetting",
    },
    {
      id: "pastry",
      role: "Pastry chef",
      venues: ["Pretty Sweet Smart Pastry", "Fortnum & Mason"],
      confirm:
        "Confirm the name 'Pretty Sweet Smart Pastry' and how it relates to Fortnum & Mason (one role, or two separate roles).",
      image: "afternoonTea",
    },
  ] as CareerEntry[],
  cta: "Talk to the chef",
};

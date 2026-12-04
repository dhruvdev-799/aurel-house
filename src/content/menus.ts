/**
 * Signature menus — the client's own menus, as supplied.
 *
 * Rules:
 *  - Dish names and their meaning are the client's. Only obvious spelling
 *    and punctuation have been corrected.
 *  - No prices, no ingredients beyond those named, no dietary labels and no
 *    allergen statements.
 *  - Photographs are illustrative supporting images, never presented as the
 *    exact dish. `imageNote` says so on the page.
 *  - Anything uncertain carries a `confirm` note (never rendered) and is
 *    listed in CONTENT-VERIFICATION.md.
 */

import type { ImageKey } from "@/content/images";
import type { Line } from "@/content/home";

export type MenuCourse = {
  /** e.g. "Starters". Omit for a menu served as a simple sequence. */
  label?: string;
  /** A short note under the label, as supplied, e.g. "Guests choose one". */
  note?: string;
  /** Numbered as a course in the sequence (false for an opening bread). */
  numbered?: boolean;
  dishes: string[];
};

export type Menu = {
  id: string;
  /** Display number, e.g. "01". */
  number: string;
  name: string;
  /** One line under the name. Describes the format only — no claims. */
  format: string;
  /** Short introduction. Atmosphere, not ingredients. */
  intro: string;
  courses: MenuCourse[];
  /** Supporting photographs: [lead, detail]. Illustrative only. */
  images: [ImageKey, ImageKey];
  /** The menu's own colour identity (see `.menu-tone-*` in components.css). */
  tone: "earth" | "fig" | "tide" | "summer";
  confirm?: string[];
};

export const menusSection = {
  id: "menus",
  eyebrow: "Signature menus",
  title: [
    [{ text: "Four menus," }],
    [
      { text: "one ", accent: false },
      { text: "table", accent: true },
    ],
  ] satisfies Line[],
  lede: "A collection of the chef's own menus. Each can be served as written, or used as the starting point for one shaped around your occasion.",
  imageNote: "Photographs are illustrative and do not show the dishes on this menu.",
  dietaryNote:
    "Dietary requirements and allergies are discussed with you for every menu before anything is confirmed.",
  cta: "Enquire about this menu",
};

export const menus: Menu[] = [
  {
    id: "nubia",
    number: "01",
    name: "Nubia",
    format: "Five-course menu",
    intro:
      "A sequence that moves from lupin bread, pearl barley and pumpkin, through bass and lamb, to a cassava tart.",
    courses: [
      { label: "To begin", numbered: false, dishes: ["Lupin bread and house butter"] },
      {
        numbered: true,
        dishes: [
          "Creamed pearl barley, pumpkin, goat's cheese and rocket",
          "Duck egg, aubergine and red pepper coulis",
          "Bass, sage and onion stuffing, prawns, greens and gremolata",
          "Lamb loin, pressed potatoes, spinach and lamb sauce",
          "Cassava tart and banana ice cream",
        ],
      },
    ],
    images: ["vealPlate", "lambPlate"],
    tone: "earth",
    confirm: [
      "Menu name spelling: 'Nubia'.",
      "Course count: described as five courses, with bread plus five further dishes supplied. Shown here as bread to begin, then five numbered courses — confirm this reading.",
    ],
  },
  {
    id: "y-han-1",
    number: "02",
    name: "Y Han 1",
    format: "Bread, starter, main and dessert",
    intro:
      "Figs and goat's cheese or a date and tamarind granita to open, then duck or red mullet, and dessert.",
    courses: [
      { label: "To begin", numbered: false, dishes: ["House bread and butter"] },
      {
        label: "Starter",
        note: "Guests choose one",
        dishes: [
          "Baked fig, goat's cheese, truffle and black olives",
          "Date and tamarind granita with caramelised pineapple",
        ],
      },
      {
        label: "Main",
        dishes: [
          "Duck breast, braised leg, pressed potatoes, kale and duck sauce",
          "Red mullet, confit tomato, fennel and green olives",
        ],
      },
      {
        label: "Dessert",
        dishes: [
          "Date pudding, banana ice cream and black pepper caramel",
          "Pineapple carpaccio, vanilla and lime syrup, coconut sorbet",
        ],
      },
    ],
    images: ["gamePlate", "figPlate"],
    tone: "fig",
    confirm: [
      "Menu name spelling: 'Y Han 1'.",
      "Mains and desserts: confirm whether guests also choose one of each (only the starters were marked 'guests choose one').",
    ],
  },
  {
    id: "y-han-2",
    number: "03",
    name: "Y Han 2",
    format: "Bread, starters, main and dessert",
    intro:
      "Scallops or burrata to start, tandoori monkfish or roasted cauliflower, and an apple crumble or chocolate to finish.",
    courses: [
      { label: "To begin", numbered: false, dishes: ["House bread and butter"] },
      {
        label: "Starters",
        dishes: [
          "Scallops, caramelised cauliflower and black pudding",
          "Whole burrata, extra virgin olive oil and pistachio crumb",
        ],
      },
      {
        label: "Main",
        dishes: [
          "Grilled tandoori monkfish, raita, lemon pickle and spiced yoghurt",
          "Roasted cauliflower, wild mushrooms and spinach",
        ],
      },
      {
        label: "Dessert",
        dishes: [
          "Apple and almond crumble with cinnamon ice cream",
          "Chocolate crémeux, chocolate soil and coconut sorbet",
        ],
      },
    ],
    images: ["searedScallops", "burrata"],
    tone: "tide",
    confirm: [
      "Menu name spelling: 'Y Han 2'.",
      "Confirm whether guests choose one dish per course.",
    ],
  },
  {
    id: "just-summer",
    number: "04",
    name: "Just Summer",
    format: "A seasonal summer collection",
    intro:
      "Four ways to eat in the long days: a Wimbledon platter, afternoon tea, chilled prawns and a cheese board.",
    courses: [
      {
        label: "Wimbledon platter",
        dishes: [
          "Two grilled salmon and prawn skewers with lemon",
          "Four spears of asparagus with shaved Parmesan",
          "New potato salad with dill",
          "Strawberries with cream and shortbread",
        ],
      },
      {
        label: "Afternoon tea",
        dishes: [
          "Chocolate-dipped strawberries",
          "Strawberry scones with clotted cream and jam",
          "Cucumber sandwiches",
          "Smoked salmon sandwiches",
        ],
      },
      {
        label: "Fresh prawns with garlic aioli",
        dishes: [
          "Eight chilled king prawns",
          "Garlic aioli and lemon",
          "Toasted ciabatta",
        ],
      },
      {
        label: "Cheese board",
        dishes: ["Cheese selection", "Chutney", "Celery", "Grapes"],
      },
    ],
    images: ["strawberryTart", "prawnsPlatter"],
    tone: "summer",
    confirm: [
      "Confirm whether the four collections are ordered separately or together, and whether 'Wimbledon platter' may be used as a name.",
    ],
  },
];

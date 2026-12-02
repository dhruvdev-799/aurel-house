/**
 * Homepage copy and content data. Components render this; edit wording here.
 *
 * Rules:
 *  - Never invent the chef's name, awards, clients, reviews, prices or history.
 *  - The only approved figure is the chef's 30+ years of experience. Any other
 *    figure goes in `stats` with `verified: false` until the client confirms it.
 *  - Ingredient highlights and allergen lists are shown ONLY when supplied by
 *    the client (`highlights`, `allergens` on each act). They are empty now.
 *  - No recipes, methods or quantities.
 *  - Lines marked CONFIRM describe how the business works; check before launch.
 */

import { brand } from "@/config/brand";
import type { ImageKey, VideoKey } from "@/content/images";
import type { EnquiryKind } from "@/lib/enquiry";

/** Typed media references: a typo in a key fails the build. */
const img = (key: ImageKey): ImageKey => key;
const vid = (key: VideoKey): VideoKey => key;

/** A display line; `accent` segments are set in the italic serif. */
export type Line = ReadonlyArray<{ text: string; accent?: boolean }>;

/** What a button asks the enquiry form to pre-select. */
export type EnquiryIntent = {
  kind: EnquiryKind;
  category?: string;
  eventType?: string;
  note?: string;
};

const years = brand.yearsExperience;

/* ------------------------------------------------------------------ */
/* Hero                                                                 */

export const hero = {
  /** Opening photograph and the hero canvas: one image, so the reveal lands on it. */
  opening: img("chocolateDark"),
  canvas: img("chocolateDark"),
  /** What the piping becomes: wiped in inside the cloche on scroll. */
  result: img("tieredCelebrationCake"),
  kicker: `Chef-led · ${years}+ years of baking and cooking`,
  /** Supporting line, top right on desktop. Services only; no claims. */
  range: "Cakes · Patisserie · Bakery · Savoury catering",
  title: [
    [{ text: "Bespoke cakes" }],
    [{ text: "& catering," }],
    [{ text: "made by hand", accent: true }],
  ] satisfies Line[],
  /**
   * Three short chapters that follow the desktop scroll story: the chef,
   * the hand at work, the finished piece and what it is made for. On mobile
   * and under reduced motion only the first is shown.
   */
  chapters: [
    `Every cake, pastry and plate is made to order by a chef with more than ${years} years' experience.`,
    "Piped, finished and assembled by hand, to your brief and your numbers.",
    "Celebration cakes, patisserie, bakery and savoury food for weddings, private celebrations and corporate events.",
  ],
  primary: { label: "Request a quotation", href: "#quote" },
  secondary: { label: "Explore the repertoire", href: "#repertoire" },
};

/* ------------------------------------------------------------------ */
/* Overture — the business in one sentence, then its range              */

export type OvertureToken = { text: string } | { image: ImageKey };

export const overture = {
  id: "overture",
  sentence: [
    { text: "Thirty years of" },
    { image: img("handsKneading") },
    { text: "baking, pastry" },
    { image: img("berryTartlets") },
    { text: "and cooking, brought into one kitchen" },
    { image: img("dimSum") },
    { text: "for the celebrations and gatherings that deserve more than catering." },
  ] as OvertureToken[],
  range: [
    { name: "Cakes", image: img("tieredCelebrationCake"), act: "cakes" },
    { name: "Patisserie", image: img("milleFeuille"), act: "patisserie" },
    { name: "Bakery & desserts", image: img("scoredSourdough"), act: "bakery-desserts" },
    { name: "Savoury creations", image: img("canapeSelection"), act: "savoury" },
    { name: "Bespoke experiences", image: img("dessertTable"), act: "bespoke" },
  ],
};

/* ------------------------------------------------------------------ */
/* About the chef + statistics                                         */

export type Stat = {
  /** Target number for the count-up. */
  value: number;
  suffix?: string;
  label: string;
  /** Only verified statistics are ever rendered. */
  verified: boolean;
};

/**
 * Statistics. Add real, client-confirmed figures here and set `verified: true`.
 * Unverified entries are never shown — they are listed only as reminders.
 */
export const stats: Stat[] = [
  {
    value: years,
    suffix: "+",
    label: "Years of culinary and baking experience",
    verified: true,
  },
  { value: 0, label: "Celebration cakes made", verified: false }, // TODO(client)
  { value: 0, label: "Events catered", verified: false }, // TODO(client)
];

export const about = {
  id: "about",
  title: [
    [{ text: "A chef's hand" }],
    [{ text: "behind " }, { text: "every", accent: true }],
    [{ text: "order" }],
  ] satisfies Line[],
  lede: `Aurel House is led by a chef with more than ${years} years of culinary and baking experience.`,
  body: [
    // CONFIRM
    "That time has covered celebration cakes and patisserie, bread and desserts, and savoury food drawn from several cuisines. The result is a kitchen that can make the cake, the dessert table and the food for the whole occasion.",
    "Every order starts with a conversation about the occasion, the people and the details, and is then made for that date and nobody else's.",
  ],
  disciplines: [
    "Celebration cakes",
    "Patisserie",
    "Bakery & desserts",
    "Savoury food",
    "Event catering",
  ],
  portrait: img("handsKneading"),
  detail: img("raspberriesHand"),
};

/* ------------------------------------------------------------------ */
/* Repertoire                                                           */

export type Act = {
  id: string;
  name: string;
  /** One line shown on the card. */
  line: string;
  image: ImageKey;
  description: string;
  variations: string[];
  /** Client-supplied ingredient highlights only. Empty until supplied. */
  highlights?: string[];
  /** Client-supplied allergen information only. Empty until supplied. */
  allergens?: string[];
  enquiry: EnquiryIntent;
  cta: string;
};

export const repertoire = {
  id: "repertoire",
  title: [[{ text: "The " }, { text: "repertoire", accent: true }]] satisfies Line[],
  intro:
    "Five ways to bring Aurel House to the table. Open any of them to see what can be made for you.",
  allergenNote:
    "Allergen and ingredient information is confirmed with you for every order. Tell us about any dietary requirements when you enquire.",
  acts: [
    {
      id: "cakes",
      name: "Cakes",
      line: "Celebration and signature cakes",
      image: img("tieredCelebrationCake"),
      description:
        "Celebration cakes designed around your occasion and guest count, and a small repertoire of house signature cakes, layered and finished by hand.",
      variations: [
        "Birthday",
        "Anniversary",
        "Wedding",
        "Engagement",
        "Christening",
        "Signature gâteaux",
      ],
      enquiry: { kind: "order", category: "Celebration cake" },
      cta: "Enquire about a cake",
    },
    {
      id: "patisserie",
      name: "Patisserie",
      line: "Pastries, tarts, choux and petits fours",
      image: img("berryTartlets"),
      description:
        "Classic patisserie and pastries in individual and sharing sizes, for dessert tables, gift boxes, breakfasts and the end of a meal.",
      variations: [
        "Fruit tarts",
        "Mille-feuille",
        "Éclairs and choux",
        "Macarons",
        "Croissants and viennoiserie",
      ],
      enquiry: { kind: "order", category: "Patisserie" },
      cta: "Enquire about patisserie",
    },
    {
      id: "bakery-desserts",
      name: "Bakery & desserts",
      line: "Breads, bakes and desserts to finish",
      image: img("scoredSourdough"),
      description:
        "Breads, bakes and desserts, from slow-proved loaves to cheesecakes and chocolate tarts for the table.",
      variations: [
        "Breads",
        "Cheesecakes",
        "Chocolate tarts",
        "Plated desserts",
        "Sharing desserts",
      ],
      enquiry: { kind: "order", category: "Bakery & desserts" },
      cta: "Enquire about bakery",
    },
    {
      id: "savoury",
      name: "Savoury creations",
      line: "Canapés, boards and dishes from several cuisines",
      image: img("dimSum"),
      description:
        "Canapés, grazing boards and dishes drawn from several culinary traditions, cooked for a table of six or a full function.",
      variations: [
        "Canapés",
        "Grazing boards",
        "Sharing dishes",
        "Buffets",
        "Plated courses",
      ],
      enquiry: {
        kind: "celebration",
        eventType: "Bespoke catering",
        note: "Savoury food",
      },
      cta: "Enquire about savoury food",
    },
    {
      id: "bespoke",
      name: "Bespoke culinary experiences",
      line: "The whole occasion from one kitchen",
      image: img("dessertTable"),
      description:
        "The cake, the dessert table and the food for your guests, planned together around your brief, your venue and your numbers.",
      variations: [
        "Dessert tables",
        "Celebration menus",
        "Corporate catering",
        "Seasonal events",
      ],
      enquiry: { kind: "bespoke", category: "Bespoke creation" },
      cta: "Plan a bespoke experience",
    },
  ] satisfies Act[],
};

/* ------------------------------------------------------------------ */
/* How it is made — sticky storytelling                                 */

export const process = {
  id: "process",
  title: [[{ text: "How it is " }, { text: "made", accent: true }]] satisfies Line[],
  lede: "Every order follows the same care, from the first ingredient to the moment it is served.",
  steps: [
    {
      title: "Prepare",
      text: "Ingredients are chosen for flavour and prepared fresh for each order.",
      image: img("preparingIngredients"),
    },
    {
      title: "Mix",
      text: "Batters, doughs and fillings are made by hand, in quantities that suit the order.",
      image: img("shapingRolls"),
    },
    {
      title: "Bake",
      text: "Bakes are given the time they need, so texture and colour come out right.",
      image: img("sourdoughBaking"),
    },
    {
      title: "Decorate",
      text: "Piping, glazing and finishing are done by hand, because the last details are the ones guests notice.",
      image: img("pipingDetail"),
    },
    {
      title: "Present",
      text: "Each creation is finished and presented for the occasion it was made for.",
      image: img("platedDessertDark"),
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Every occasion                                                       */

export type Occasion = {
  id: string;
  name: string;
  text: string;
  /** Its own image set, cycled in a slow loop (first image = the still). */
  images: ImageKey[];
  enquiry: EnquiryIntent;
  cta: string;
};

export const occasions = {
  id: "occasions",
  title: [[{ text: "Every " }, { text: "occasion", accent: true }]] satisfies Line[],
  lede: "Tell us about the occasion and we will shape the food around it: the menu, the creations and the numbers, with a personalised quotation.",
  promises: [
    "Tailored to your numbers and venue",
    "Menus and creations discussed with you",
    "A personalised quotation for every enquiry",
  ],
  christmas: {
    name: "Christmas",
    title: [
      [{ text: "Christmas at " }],
      [{ text: "Aurel House", accent: true }],
    ] satisfies Line[],
    // CONFIRM — seasonal offer to verify with the client.
    text: "Christmas cakes, festive bakes and desserts, and food for Christmas parties at home or at work, tailored to your table.",
    items: [
      "Christmas cakes & bakes",
      "Festive desserts",
      "Christmas party catering",
      "Corporate Christmas events",
    ],
    images: [
      img("mincePies"),
      img("cinnamonStars"),
      img("chocolateTorte"),
      img("petitFours"),
    ],
    enquiry: { kind: "christmas" } satisfies EnquiryIntent,
    cta: "Enquire about Christmas",
  },
  items: [
    {
      id: "private",
      name: "Private celebrations",
      text: "Birthdays, anniversaries and family milestones, with the cake and the food designed together.",
      images: [img("berryCheesecake"), img("macaronStack"), img("strawberryTart")],
      enquiry: { kind: "celebration", eventType: "Private celebration" },
      cta: "Plan a celebration",
    },
    {
      id: "weddings",
      name: "Weddings",
      text: "Wedding cakes, dessert tables and food for the reception, planned around your day.",
      images: [img("tieredCelebrationCake"), img("dessertTable"), img("banquetSetting")],
      enquiry: { kind: "celebration", eventType: "Wedding" },
      cta: "Enquire about your wedding",
    },
    {
      id: "house-parties",
      name: "House parties",
      text: "Grazing boards, canapés and sharing dishes, ready for your guests.",
      images: [img("grazingBoard"), img("charcuterieSlate"), img("dimSum")],
      enquiry: { kind: "party", eventType: "House party" },
      cta: "Plan a house party",
    },
    {
      id: "corporate",
      name: "Corporate events",
      text: "Working lunches, client receptions, launches and seasonal parties.",
      images: [img("canapeSelection"), img("croissants"), img("milleFeuille")],
      enquiry: { kind: "corporate", eventType: "Corporate event" },
      cta: "Enquire for your company",
    },
    {
      id: "festivals",
      name: "Festivals",
      text: "Food for festivals and community events, cooked with the same care as a dinner for six.",
      images: [img("paella"), img("curry"), img("baguettes")],
      enquiry: { kind: "corporate", eventType: "Festival" },
      cta: "Enquire about a festival",
    },
    {
      id: "functions",
      name: "Functions",
      text: "Buffets, platters and trays for functions large and small.",
      images: [img("buffetTrays"), img("bakedCheesecake"), img("loavesCooling")],
      enquiry: { kind: "corporate", eventType: "Function" },
      cta: "Enquire about a function",
    },
    {
      id: "bespoke",
      name: "Bespoke catering",
      text: "Plated courses, sharing menus or a dessert-only service, written for your event.",
      images: [img("searedScallops"), img("platedDessertDark"), img("operaGateau")],
      enquiry: { kind: "celebration", eventType: "Bespoke catering" },
      cta: "Start a bespoke brief",
    },
  ] satisfies Occasion[],
};

/* ------------------------------------------------------------------ */
/* From the pass — three continuously moving columns                   */

export const pass = {
  id: "pass",
  title: [[{ text: "From the " }, { text: "pass", accent: true }]] satisfies Line[],
  lede: "Plates, bakes and finished pieces, as they leave the kitchen.",
  columns: [
    [
      img("milleFeuille"),
      img("strawberryTart"),
      img("baguettes"),
      img("chocolateTartlets"),
    ],
    [img("macaronStack"), img("chocolateTorte"), img("bakedCheesecake"), img("curry")],
    [
      img("berryCheesecake"),
      img("operaGateau"),
      img("croissants"),
      img("charcuterieSlate"),
    ],
  ] satisfies ImageKey[][],
};

/* ------------------------------------------------------------------ */
/* Gallery — photography and video                                     */

export type GalleryItem =
  { kind: "image"; image: ImageKey } | { kind: "video"; video: VideoKey };

export const gallery = {
  id: "gallery",
  title: [[{ text: "The " }, { text: "gallery", accent: true }]] satisfies Line[],
  lede: "Moments from the kitchen, in stills and in motion.",
  /** The wide opening frame that zooms open as the section arrives. */
  lead: img("platedDessertDark"),
  items: [
    { kind: "video", video: vid("buttercreamPiping") },
    { kind: "image", image: img("croissantCrumb") },
    { kind: "image", image: img("tieredCelebrationCake") },
    { kind: "video", video: vid("laminatingDough") },
    { kind: "image", image: img("loavesCooling") },
    { kind: "image", image: img("sourdoughCrumb") },
    { kind: "video", video: vid("platedPastry") },
    { kind: "image", image: img("petitFours") },
  ] satisfies GalleryItem[],
};

/* ------------------------------------------------------------------ */
/* FAQ                                                                  */

export const faq = {
  id: "faq",
  title: [[{ text: "Good to " }, { text: "know", accent: true }]] satisfies Line[],
  lede: "Answers to the questions we are asked most. Anything else, just ask.",
  /** Shown in the cloche until a question is opened. */
  image: img("petitFours"),
  items: [
    {
      q: "What types of cakes and food can I order?",
      a: "Celebration and signature cakes, patisserie and pastries, bakery and desserts, and savoury food from several cuisines, from a single cake to catering for a whole event.",
      image: img("petitFours"),
    },
    {
      q: "Can I request a bespoke creation?",
      a: "Yes. Most orders are made to a brief. Share the occasion, any theme or reference and the number of guests, and we will talk through what is possible.",
      image: img("pipingDetail"),
    },
    {
      q: "Do you cater for weddings and private events?",
      a: "Yes: weddings, private celebrations and house parties, as well as corporate events, festivals and functions. Choose the event option in the enquiry form to share the details.",
      image: img("banquetSetting"),
    },
    {
      q: "How far in advance should I enquire?",
      a: "As early as you can, particularly for weddings, larger events and busy seasons. Every order is planned individually, so the time needed depends on what you would like. Get in touch and we will let you know.",
      image: img("whiskingBatter"),
    },
    {
      q: "Can I discuss dietary requirements and allergens?",
      a: "Yes. Tell us about any dietary requirements or allergies when you enquire. Ingredient and allergen information is discussed and confirmed with you for every order.",
      image: img("preparingIngredients"),
    },
    {
      q: "How do I request a quotation?",
      a: "Use the enquiry form and choose the type of enquiry. We will reply to talk through the details and prepare a personalised quotation.",
      image: img("raspberriesHand"),
    },
    {
      q: "Can I enquire about Christmas orders?",
      a: "Yes. Choose Christmas in the enquiry form for festive cakes, bakes, desserts or Christmas party catering, at home or for your workplace.",
      image: img("mincePies"),
    },
    {
      q: "What information should I provide when making an enquiry?",
      a: "The occasion and date, the number of guests or portions, where it will take place, any dietary requirements, and any ideas or references you have. If you are not sure yet, a short message is a good start.",
      image: img("handsKneading"),
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Quotation                                                            */

export const quote = {
  id: "quote",
  title: [
    [{ text: "Request a" }],
    [{ text: "quotation", accent: true }],
  ] satisfies Line[],
  lede: "For a single cake or a full event, tell us about the occasion. Aurel House will come back to you to talk it through.",
  /** Behind the invitation: a table set for a celebration. */
  image: img("dessertTable"),
  steps: [
    "Tell us about the occasion",
    "We talk through ideas, numbers and a quotation",
    "Confirm the details and the date",
  ],
  kinds: [
    {
      id: "order",
      label: "Cakes and desserts",
      hint: "Celebration cakes, patisserie, bakes",
    },
    { id: "bespoke", label: "Bespoke creation", hint: "Made to your own brief" },
    {
      id: "celebration",
      label: "Wedding or celebration",
      hint: "Weddings, birthdays, milestones",
    },
    { id: "party", label: "Private party", hint: "House parties and gatherings" },
    {
      id: "corporate",
      label: "Corporate catering",
      hint: "Lunches, receptions, launches",
    },
    {
      id: "christmas",
      label: "Christmas order",
      hint: "Festive cakes, bakes and parties",
    },
    { id: "general", label: "General enquiry", hint: "Anything else" },
  ] satisfies { id: EnquiryKind; label: string; hint: string }[],
  /**
   * Requirements a visitor can tick. They describe what the visitor needs;
   * they are not claims about the kitchen. Each is discussed and confirmed.
   */
  dietary: [
    "Vegetarian",
    "Vegan",
    "Gluten-free",
    "Dairy-free",
    "Egg-free",
    "Nut allergy",
    "Halal",
    "Other allergy",
  ],
  categories: {
    order: [
      "Celebration cake",
      "Signature cake",
      "Wedding cake",
      "Patisserie",
      "Pastries",
      "Bakery & desserts",
      "Savoury food",
      "Something else",
    ],
    bespoke: ["Bespoke cake", "Dessert table", "Bespoke creation", "Something else"],
    christmas: [
      "Christmas cakes & bakes",
      "Festive desserts",
      "Christmas party catering",
      "Corporate Christmas event",
      "Something else",
    ],
  },
  eventTypes: [
    "Wedding",
    "Private celebration",
    "House party",
    "Corporate event",
    "Festival",
    "Function",
    "Bespoke catering",
    "Something else",
  ],
};

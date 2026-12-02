/**
 * Homepage copy and content data. Components render this; edit wording here.
 *
 * Rules:
 *  - Never invent the chef's name, awards, clients, reviews or history.
 *  - Catalogue entries are the client's own category list. Their details are
 *    SAMPLE content until the real catalogue arrives (`catalogue.status`),
 *    and the site labels them as such.
 *  - No recipes, methods or quantities.
 */

import { brand } from "@/config/brand";
import type { ImageKey } from "@/content/images";
import type { VideoKey } from "@/content/media";

/** Typed image reference: a typo in a key fails the build. */
const img = (key: ImageKey): ImageKey => key;

/** A display line; `accent` segments are set in the italic serif. */
export type Line = ReadonlyArray<{ text: string; accent?: boolean }>;

/** What a product sheet or pathway hands to the enquiry form. */
export type EnquiryIntent =
  | { path: "order"; category?: string; product?: string }
  | { path: "event"; eventType?: string };

/* ------------------------------------------------------------------ */

export const hero = {
  // Three fixed lines (never re-wrap while the web font loads → no layout shift).
  title: [
    [{ text: "Cakes, pastry" }],
    [{ text: "& cuisine" }],
    [{ text: "for the occasion", accent: true }],
  ] as Line[],
  lede: `Celebration cakes, patisserie and event catering from a chef with ${brand.yearsExperience}+ years at the bench.`,
  primary: { label: "Request a quotation", href: "#quote" },
  secondary: { label: "Explore the repertoire", href: "#repertoire" },
  image: img("chocolateDark"),
  /** Client footage slot: set to a VideoKey once real footage is supplied. */
  video: null as VideoKey | null,
};

/* ------------------------------------------------------------------ */

export type IntroToken = { text: string } | { image: ImageKey };

export const intro = {
  id: "story",
  sentence: [
    { text: "Thirty years of baking" },
    { image: img("handsKneading") },
    { text: "pastry" },
    { image: img("berryTartlets") },
    { text: "and cooking, now in one kitchen" },
    { image: img("dimSum") },
    { text: "for your occasion." },
  ] as IntroToken[],
  facts: [
    { value: `${brand.yearsExperience}+`, label: "Years of baking and cooking" },
    { value: "4", label: "Collections: cakes, patisserie, bakery, cuisine" },
    { value: "1", label: "Kitchen for the cake, the desserts and the food" },
  ],
};

/* ------------------------------------------------------------------ */

export type CatalogueItem = {
  id: string;
  name: string;
  /** One line shown in the list. */
  summary: string;
  description: string;
  image: ImageKey;
  /** SAMPLE — typical ingredients to confirm with the client. */
  ingredients: string[];
  /** SAMPLE — sizes or portions wording to confirm. */
  sizes: string;
  variations: string[];
};

export type CatalogueCategory = {
  id: string;
  name: string;
  line: string;
  items: CatalogueItem[];
};

export const catalogue = {
  id: "repertoire",
  title: [[{ text: "The " }, { text: "repertoire", accent: true }]] satisfies Line[],
  intro: "Four collections. Choose one, then open any creation for details.",
  /**
   * "sample": the client has supplied the category list only. Every detail
   * view carries a visible note until this is set to "confirmed".
   */
  status: "sample" as "sample" | "confirmed",
  sampleNote: "Sample details. The full catalogue is being prepared with Aurel House.",
  allergenNote:
    "Allergen information will be listed once verified. Tell us about any allergy when you enquire; every order is confirmed with you before it is made.",
  categories: [
    {
      id: "cakes",
      name: "Cakes",
      line: "For birthdays, milestones and centrepieces",
      items: [
        {
          id: "celebration-cakes",
          name: "Celebration cakes",
          summary: "Tiered and decorated for the day",
          description:
            "Cakes for birthdays, anniversaries and family milestones, designed around your theme and guest count.",
          image: img("tieredCelebrationCake"),
          ingredients: [
            "Sponge of your choice",
            "Buttercream or ganache",
            "Fruit or chocolate fillings",
          ],
          sizes: "From a single tier to multiple tiers, sized to your guests",
          variations: ["Birthday", "Anniversary", "Christening", "Graduation"],
        },
        {
          id: "bespoke-cakes",
          name: "Bespoke cakes",
          summary: "Designed with you from a sketch or idea",
          description:
            "A cake designed from scratch: your flavours, your colours and a finish worked out together.",
          image: img("pipingDetail"),
          ingredients: ["Flavours chosen with you", "Hand-piped or sculpted finishes"],
          sizes: "Quoted per design",
          variations: ["Sculpted", "Hand-piped", "Floral", "Minimal"],
        },
        {
          id: "signature-cakes",
          name: "Signature cakes",
          summary: "House cakes, layered and glazed",
          description:
            "A small set of house cakes, rich and layered, for when you want something exceptional without a bespoke design.",
          image: img("operaGateau"),
          ingredients: ["Chocolate", "Coffee", "Seasonal fruit", "Nuts in some recipes"],
          sizes: "Whole cakes for sharing",
          variations: ["Layered gâteau", "Torte", "Fruit gâteau"],
        },
        {
          id: "special-occasion-cakes",
          name: "Special occasion cakes",
          summary: "Weddings, engagements, big days",
          description:
            "Statement cakes for weddings, engagements and once-in-a-lifetime occasions, planned well ahead.",
          image: img("chocolateTorte"),
          ingredients: ["Flavours chosen at consultation", "Fresh or sugar decorations"],
          sizes: "Tiered or cutting cakes, sized to the occasion",
          variations: ["Wedding", "Engagement", "Milestone birthday"],
        },
      ],
    },
    {
      id: "patisserie",
      name: "Patisserie",
      line: "Pastries, fine desserts and boxed selections",
      items: [
        {
          id: "pastries",
          name: "Pastries",
          summary: "Laminated, enriched, baked fresh",
          description:
            "Croissants and pastries for breakfasts, meetings and gatherings, in sweet and savoury versions.",
          image: img("croissantCrumb"),
          ingredients: ["Butter", "Flour", "Seasonal fillings"],
          sizes: "By the piece or by the tray",
          variations: ["Croissants", "Pains au chocolat", "Danish", "Savoury"],
        },
        {
          id: "fine-desserts",
          name: "Fine desserts",
          summary: "Plated desserts to finish a meal",
          description:
            "Composed desserts for dinners and events, plated or served individually.",
          image: img("platedDessertDark"),
          ingredients: ["Chocolate", "Fruit", "Creams and crumbs"],
          sizes: "Individual portions",
          variations: ["Plated", "Individual pots", "Dessert course"],
        },
        {
          id: "patisserie-selections",
          name: "Patisserie selections",
          summary: "Tarts, choux and petits fours",
          description:
            "Mixed selections for dessert tables, gifts and afternoon gatherings.",
          image: img("berryTartlets"),
          ingredients: ["Pastry", "Fruit", "Creams", "Almond in some pieces"],
          sizes: "Boxes and platters",
          variations: ["Tartlets", "Choux", "Macarons", "Petits fours"],
        },
      ],
    },
    {
      id: "bakery",
      name: "Bakery & desserts",
      line: "Breads, bakes and sweet selections",
      items: [
        {
          id: "bakery-creations",
          name: "Bakery creations",
          summary: "Slow-proved breads and bakes",
          description:
            "Breads and bakes for the table, from sourdough to enriched loaves.",
          image: img("scoredSourdough"),
          ingredients: ["Flour", "Water", "Salt", "Natural leaven"],
          sizes: "Loaves and rolls",
          variations: ["Sourdough", "Enriched breads", "Rolls"],
        },
        {
          id: "dessert-collections",
          name: "Dessert collections",
          summary: "Cheesecakes, tarts and sharing desserts",
          description: "Whole desserts for sharing at home or setting out at an event.",
          image: img("bakedCheesecake"),
          ingredients: ["Cream cheese", "Fruit", "Chocolate"],
          sizes: "Whole desserts for sharing",
          variations: ["Cheesecakes", "Tarts", "Traybakes"],
        },
        {
          id: "sweet-selections",
          name: "Sweet selections",
          summary: "Small sweets for tables and gifts",
          description: "Small sweet bites for dessert tables, favours and gift boxes.",
          image: img("macaronStack"),
          ingredients: ["Almond", "Sugar", "Ganache"],
          sizes: "By the box or the platter",
          variations: ["Macarons", "Truffles", "Biscuits"],
        },
      ],
    },
    {
      id: "cuisine",
      name: "Cuisine & savoury",
      line: "Food from several cuisines, savoury and prepared",
      items: [
        {
          id: "multiple-cuisines",
          name: "Multiple cuisines",
          summary: "Several traditions, one standard",
          description:
            "Dishes drawn from several culinary traditions, cooked for a table or a function.",
          image: img("dimSum"),
          ingredients: ["Menu dependent"],
          sizes: "For a table of six or a full function",
          variations: ["Sharing", "Buffet", "Plated"],
        },
        {
          id: "savoury-dishes",
          name: "Savoury dishes",
          summary: "Plated savoury courses",
          description: "Savoury courses for seated dinners and events.",
          image: img("searedScallops"),
          ingredients: ["Menu dependent"],
          sizes: "Per guest",
          variations: ["Starters", "Mains", "Tasting courses"],
        },
        {
          id: "prepared-food",
          name: "Prepared food",
          summary: "Ready to serve at home",
          description: "Prepared dishes delivered or collected ready to serve.",
          image: img("curry"),
          ingredients: ["Menu dependent"],
          sizes: "By the portion or the tray",
          variations: ["Family trays", "Individual portions"],
        },
        {
          id: "food-selections",
          name: "Food selections",
          summary: "Boards, canapés and platters",
          description: "Grazing boards, canapés and platters for parties and receptions.",
          image: img("grazingBoard"),
          ingredients: ["Menu dependent"],
          sizes: "By the board or per guest",
          variations: ["Grazing boards", "Canapés", "Platters"],
        },
      ],
    },
  ] satisfies CatalogueCategory[],
};

/* ------------------------------------------------------------------ */

export type CraftStep = {
  title: string;
  text: string;
  image: ImageKey;
  video?: VideoKey;
};

export const craft = {
  id: "craft",
  title: [[{ text: "How it is " }, { text: "made", accent: true }]] satisfies Line[],
  intro: "Six stages, all by hand. No recipes, just the care that goes in.",
  steps: [
    {
      title: "Ingredients",
      text: "Chosen for flavour first: fruit in season, good butter, proper chocolate.",
      image: img("raspberriesHand"),
    },
    {
      title: "Preparation",
      text: "Mixed and kneaded by hand, by feel as much as by recipe.",
      image: img("handsKneading"),
    },
    {
      title: "Decoration",
      text: "Cakes piped and finished by hand, to the design agreed with you.",
      image: img("pipingDetail"),
    },
    {
      title: "Pastry finishing",
      text: "Glazes, ganache and detailing applied piece by piece.",
      image: img("chocolatePiping"),
    },
    {
      title: "Presentation",
      text: "Every plate composed so it looks as considered as it tastes.",
      image: img("platedDessertDark"),
    },
    {
      title: "The final piece",
      text: "Checked, boxed or set out, ready for your occasion.",
      image: img("petitFours"),
    },
  ] as CraftStep[],
};

/* ------------------------------------------------------------------ */

export type Pathway = {
  id: string;
  name: string;
  /** Label on the collapsed panel. */
  short: string;
  for: string;
  requests: string[];
  image: ImageKey;
  intent: EnquiryIntent;
};

export const pathways = {
  id: "occasions",
  title: [[{ text: "Ways to " }, { text: "order", accent: true }]] satisfies Line[],
  intro:
    "Six routes, from a single cake to a festival. Choose yours and we will quote for it.",
  items: [
    {
      id: "cakes",
      name: "Bespoke cakes & celebrations",
      short: "Cakes & celebrations",
      for: "Birthdays, anniversaries, special occasions and custom cakes.",
      requests: [
        "A celebration or bespoke cake",
        "Patisserie to go with it",
        "Collection or delivery",
      ],
      image: img("tieredCelebrationCake"),
      intent: { path: "order", category: "Cakes" },
    },
    {
      id: "private",
      name: "Private parties & gatherings",
      short: "Private parties",
      for: "House parties, family gatherings and private celebrations.",
      requests: [
        "Grazing boards and canapés",
        "Sharing dishes",
        "A cake or dessert table",
      ],
      image: img("grazingBoard"),
      intent: { path: "event", eventType: "Private party or gathering" },
    },
    {
      id: "weddings",
      name: "Weddings & special events",
      short: "Weddings",
      for: "Weddings, milestone celebrations and larger occasions.",
      requests: [
        "Wedding or statement cakes",
        "Dessert tables",
        "Food for the reception",
      ],
      image: img("banquetSetting"),
      intent: { path: "event", eventType: "Wedding or special event" },
    },
    {
      id: "corporate",
      name: "Corporate & business events",
      short: "Corporate",
      for: "Corporate functions, professional gatherings and business catering.",
      requests: ["Working lunches", "Canapé receptions", "Branded cakes or desserts"],
      image: img("canapeSelection"),
      intent: { path: "event", eventType: "Corporate or business event" },
    },
    {
      id: "festivals",
      name: "Festivals & large functions",
      short: "Festivals",
      for: "Larger food orders, festivals and organised functions.",
      requests: [
        "Food at volume",
        "Buffets and trays",
        "Menus planned around your numbers",
      ],
      image: img("paella"),
      intent: { path: "event", eventType: "Festival or large function" },
    },
    {
      id: "bespoke",
      name: "Bespoke catering",
      short: "Bespoke catering",
      for: "Tailored food selections and a personalised quotation.",
      requests: [
        "A menu written for you",
        "Several cuisines",
        "Desserts and savoury together",
      ],
      image: img("dessertTable"),
      intent: { path: "event", eventType: "Bespoke catering" },
    },
  ] satisfies Pathway[],
};

/* ------------------------------------------------------------------ */

export type GalleryCategory = "cakes" | "bakery" | "cuisine" | "events" | "behind";

export type GalleryItem =
  | { kind: "image"; image: ImageKey; category: GalleryCategory; shape?: "tall" | "wide" }
  | {
      kind: "video";
      video: VideoKey;
      category: GalleryCategory;
      shape?: "tall" | "wide";
    };

export const gallery = {
  id: "gallery",
  title: [[{ text: "From the " }, { text: "pass", accent: true }]] satisfies Line[],
  filters: [
    { id: "all", label: "All" },
    { id: "cakes", label: "Cakes" },
    { id: "bakery", label: "Pastry & bakery" },
    { id: "cuisine", label: "Cuisine & savoury" },
    { id: "events", label: "Events" },
    { id: "behind", label: "Behind the scenes" },
  ] as const,
  items: [
    { kind: "image", image: img("milleFeuille"), category: "bakery", shape: "tall" },
    { kind: "image", image: img("strawberryTart"), category: "bakery" },
    { kind: "video", video: "cakeMaking", category: "behind", shape: "tall" },
    { kind: "image", image: img("dessertTable"), category: "events", shape: "wide" },
    { kind: "image", image: img("chocolateTartlets"), category: "bakery" },
    { kind: "image", image: img("operaGateau"), category: "cakes" },
    { kind: "image", image: img("paella"), category: "cuisine", shape: "wide" },
    { kind: "image", image: img("sourdoughBaking"), category: "behind" },
    { kind: "image", image: img("chocolateTorte"), category: "cakes", shape: "tall" },
    { kind: "image", image: img("charcuterieSlate"), category: "cuisine" },
    { kind: "image", image: img("buffetTrays"), category: "events" },
    { kind: "image", image: img("croissants"), category: "bakery" },
    { kind: "image", image: img("shapingRolls"), category: "behind", shape: "wide" },
    { kind: "image", image: img("berryCheesecake"), category: "cakes" },
    { kind: "image", image: img("banquetSetting"), category: "events" },
    { kind: "image", image: img("loavesCooling"), category: "bakery" },
  ] satisfies GalleryItem[],
};

/* ------------------------------------------------------------------ */

export type Testimonial = {
  quote: string;
  /** Only with the customer's written permission. */
  name?: string;
  context?: string;
  /** Must be true before it is ever shown in production. */
  verified: boolean;
};

export type Credential = {
  label: string;
  detail?: string;
  href?: string;
  verified: boolean;
};

export const trust = {
  id: "trust",
  title: [[{ text: "Why " }, { text: "Aurel House", accent: true }]] satisfies Line[],
  stat: { value: `${brand.yearsExperience}+`, label: "years of baking and cooking" },
  // CONFIRM — how the business works.
  points: [
    {
      title: "Made to order",
      text: "Nothing is made until the details are agreed with you.",
    },
    { title: "One kitchen", text: "Cakes, desserts and savoury food planned together." },
    {
      title: "Allergens taken seriously",
      text: "Every allergy is discussed before an order is confirmed.",
    },
  ],
  /** Real, verified customer feedback only. Empty until supplied. */
  testimonials: [] as Testimonial[],
  /** Verified awards, press and credentials only. Empty until supplied. */
  credentials: [] as Credential[],
};

/* ------------------------------------------------------------------ */

export const quote = {
  id: "quote",
  title: [
    [{ text: "Request a" }],
    [{ text: "quotation", accent: true }],
  ] satisfies Line[],
  lede: "Three short steps. We reply to talk it through.",
  orderCategories: catalogue.categories.map((c) => ({
    name: c.name,
    items: c.items.map((i) => i.name),
  })),
  eventTypes: [
    "Private party or gathering",
    "Wedding or special event",
    "Corporate or business event",
    "Festival or large function",
    "Bespoke catering",
    "Something else",
  ],
  arrangements: [
    "Drop-off, ready to serve",
    "Buffet",
    "Plated service",
    "Canapés and grazing",
    "Dessert table",
    "Not sure yet",
  ],
};

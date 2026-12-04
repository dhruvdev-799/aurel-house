# Shangar

Website for **SHANGAR**, a chef-led culinary brand: private dining, bespoke
multi-course menus, events, weddings, corporate food, catering, patisserie and
cakes. Built with Next.js (App Router), React and TypeScript.

The brand name lives in one place, `src/config/brand.ts` (`NAME`). Everything
that needs client confirmation is listed in `CONTENT-VERIFICATION.md`.

## Stack

| Layer      | Package                                          | Version |
| ---------- | ------------------------------------------------ | ------- |
| Framework  | `next` (App Router, Turbopack, Cache Components) | 16.4.6  |
| UI         | `react`, `react-dom`                             | 19.3.1  |
| Language   | `typescript`                                     | 6.0.3   |
| Styling    | `tailwindcss` v4 + custom CSS tokens             | 4.3.3   |
| Animation  | `gsap` + `ScrollTrigger`, `@gsap/react`          | 3.15.1  |
| Animation  | `framer-motion`                                  | 14.14.0 |
| Linting    | `eslint` 9 + `eslint-config-next`                | 9.39.5  |
| Formatting | `prettier` + `prettier-plugin-tailwindcss`       | 3.10.1  |

> **Pinned on purpose:** TypeScript stays on 6.0.x and ESLint on 9.x until
> `typescript-eslint` supports TS 7 and the React/a11y ESLint plugins support
> ESLint 10. Check peer ranges before upgrading either.

## Requirements

- Node.js **22 LTS** (see `.nvmrc`; minimum 20.9)
- npm 10+

## Getting started

```bash
npm install
cp .env.example .env.local   # then edit values
npm run dev                  # http://localhost:3000
```

## Scripts

| Command             | Purpose                                   |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Development server (Turbopack)            |
| `npm run build`     | Production build                          |
| `npm run start`     | Serve the production build                |
| `npm run lint`      | ESLint                                    |
| `npm run lint:fix`  | ESLint with auto-fix                      |
| `npm run typecheck` | TypeScript type check                     |
| `npm run format`    | Format all files with Prettier            |
| `npm run check`     | Lint + typecheck + format check (CI gate) |

## Creative direction — "Culinary Theatre"

The site is staged like a performance: a warm near-black **stage**, food lit
like plates under a pass lamp, **persimmon** as the signature stage light, and
one **porcelain** light scene. Type is a theatre bill, not a magazine:
condensed **Bricolage Grotesque** capitals, single italic **Instrument Serif**
accent words, **Instrument Sans** for reading. Palette, contrast ratios and
rules live in `src/styles/tokens.css`.

The homepage runs: hero (opening reveal) → introduction → the chef →
signature menus → private dining → the culinary collection → occasions →
how it comes together → from the kitchen → gallery → testimonials (hidden
until real reviews exist) → FAQ → plan your experience (enquiry).

## Project structure

```
src/
├── app/
│   ├── layout.tsx            # <html>, fonts, metadata, header, footer, cursor
│   ├── template.tsx          # Page transition (persimmon curtain)
│   ├── page.tsx              # Homepage: composes the sections in order
│   ├── credits/page.tsx      # Photography credits (licence attribution)
│   ├── actions/enquiry.ts    # Server Action: validates + forwards enquiries
│   └── globals.css           # Tailwind entry, token → theme mapping, base
├── components/
│   ├── ui/                   # Heading, ButtonLink, Container
│   ├── media/photo.tsx       # next/image in a frame (one shared grade)
│   ├── interactive/          # CustomCursor, Magnetic
│   ├── motion/scroll-fx.tsx  # Shared scroll choreography via data attributes
│   ├── layout/               # SiteHeader, ProgrammeMenu, SiteFooter
│   └── sections/             # hero/, overture, chef, menus, private-dining,
│                             # repertoire/, occasions, process, pass-gallery,
│                             # gallery, testimonials/, faq, quote/ (enquiry)
├── config/brand.ts           # Brand identity, contact, navigation, CTA
├── content/
│   ├── home.ts               # Homepage copy: hero, collection, occasions, FAQ, enquiry
│   ├── chef.ts               # The chef: biography and career (editable, unverified items flagged)
│   ├── menus.ts              # The four signature menus, dish by dish
│   ├── testimonials.ts       # Approved reviews only (none yet)
│   └── images.ts             # Image registry: src, size, alt, licence credit
├── lib/                      # env, fonts, gsap, enquiry, enquiry-intent, utils
└── styles/                   # tokens.css, components.css
public/images/stand-in/       # TEMPORARY licensed photographs (see below)
```

## Photography

There are **no client photographs yet**. Every image in `public/images/stand-in/`
is a licensed Wikimedia Commons photograph (CC0, CC BY, CC BY-SA or public
domain) used as a temporary stand-in. None of them shows the chef's own work,
kitchen, events or dishes, and the chef and menu sections say so on the page.
Each one is attributed at `/credits`, as its licence requires.

To replace an image, overwrite the file, then update its entry in
`src/content/images.ts` (`src`, `width`, `height`, `alt`). Delete its
`credit` once it is the client's own photograph. Keys stay the same, so no
component changes.

## Motion system

| Moment                                                                             | How                                               | File                                               |
| ---------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------- |
| Opening: persimmon line, photo opens from it, lifts onto the hero                  | Pure CSS keyframes (never waits on JS)            | `styles/components.css`, `sections/hero/hero.tsx`  |
| Hero depth: pointer parallax and scroll separation of layers                       | GSAP (desktop only)                               | `sections/hero/hero-motion.tsx`                    |
| Overture words, inline photo pills, frame reveals, layered drift                   | GSAP + ScrollTrigger via data attributes          | `motion/scroll-fx.tsx`                             |
| The chef: 30+ count-up, portrait swaps to each kitchen on hover, overlapping drift | Framer Motion + data attributes                   | `sections/chef.tsx`                                |
| Signature menus: accessible tabs, image wipe, staggered courses, tone per menu     | Framer Motion                                     | `sections/menus.tsx`                               |
| Private dining: scrubbed full-bleed reveal; pointer-following preview (desktop)    | GSAP + ScrollTrigger; Framer Motion springs       | `sections/private-dining.tsx`                      |
| Repertoire: pinned horizontal track (desktop); one-card carousel (mobile)          | GSAP + ScrollTrigger; scroll-snap carousel        | `sections/repertoire/`, `interactive/carousel.tsx` |
| How it is made: sticky visual, image wipes per step                                | CSS sticky + IntersectionObserver + Framer Motion | `sections/process.tsx`                             |
| Occasions: varied card grid with lighting                                          | Framer Motion                                     | `sections/occasions.tsx`                           |
| From the pass: three columns looping up / down / up                                | CSS transform loops, pause control                | `sections/pass-gallery.tsx`                        |
| Gallery videos: only the most visible clip plays                                   | IntersectionObserver                              | `media/inview-video.tsx`                           |
| Header capsule, menu, sheets, lightbox, page transition, cursor, magnetic buttons  | Framer Motion                                     | `layout/`, `interactive/`, `app/template.tsx`      |

Rules: transform/opacity/clip-path only; one library per element; every GSAP
effect inside `useGSAP` + `gsap.matchMedia()` (reverted on unmount, skipped
under reduced motion); a single pinned sequence (the desktop repertoire);
phones get carousels and vertical layouts. Content is visible without JS.

## Client content still needed

- Photography and video (every file in `public/images/stand-in/` and
  `public/media/stand-in/` is a credited stand-in; see `src/content/images.ts`).
- Everything in `CONTENT-VERIFICATION.md`: career wording, named chefs, menu
  details (including the Nubia course count), service model and area.
- Verified statistics: `stats` in `src/content/home.ts` (only `verified: true` render).
- Approved testimonials: `approved` in `src/content/testimonials.ts` (the
  section stays hidden until then; never use third-party review sites).
- Contact details and social links: `src/config/brand.ts`.

## Environment variables & secrets

- `.env.example` is the only env file in Git. Copy it to `.env.local`.
- All other `.env*` files, keys and certificates are ignored by Git.
- `NEXT_PUBLIC_*` variables are shipped to the browser — **never** put secrets
  in them. Read server-only secrets only in server code.

| Variable                     | Required | Description                                                                |
| ---------------------------- | -------- | -------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`       | prod     | Canonical origin for metadata, sitemap, robots                             |
| `NEXT_PUBLIC_SITE_INDEXABLE` | launch   | Unset = `noindex` + robots disallow (client review). Set to `1` at launch. |
| `ENQUIRY_WEBHOOK_URL`        | prod     | Server-only. Enquiry JSON is POSTed here; without it the form says so      |
| `TESTIMONIALS_PREVIEW`       | never    | `1` shows FICTIONAL preview reviews for private design review only         |

## Before launch

- [ ] Replace every stand-in photograph with the client's own (see Photography)
- [ ] Connect the enquiry form: set `ENQUIRY_WEBHOOK_URL`
- [ ] Work through `CONTENT-VERIFICATION.md` with the client
- [ ] Set `NEXT_PUBLIC_SITE_INDEXABLE=1` only for the public launch
- [ ] Replace all `TODO(brand)` values in `src/config/brand.ts` and `src/styles/tokens.css`
- [ ] Confirm the type system (Bricolage Grotesque + Instrument Serif/Sans) or supply licensed brand fonts
- [ ] Replace the favicon and `src/app/opengraph-image.jpg` (currently a stand-in photograph)
- [ ] Set `NEXT_PUBLIC_SITE_URL` in the hosting environment
- [ ] Add a Content-Security-Policy header once third-party scripts are known

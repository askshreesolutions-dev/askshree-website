# AskShree Solutions website

Marketing site for ASKSHREE SOLUTIONS, a business growth and technology company.

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind v4 · Framer Motion · React Three Fiber

```bash
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
npm run lint
npm run format
```

## Routes

| Route              | Page                                                    |
| ------------------ | ------------------------------------------------------- |
| `/`                | Home: 3D hero, solutions index, why us, ecosystem, founders, testimonials |
| `/solutions`       | All seven solutions in detail                           |
| `/solutions/crm`   | CRM product page                                        |
| `/solutions/erp`   | ERP product page, with the Suraksha City case study     |
| `/industries`      | Industries served, plus the AI and cybersecurity focus   |
| `/about`           | Company, philosophy, founders                           |
| `/contact`         | Enquiry form and direct founder contacts                |
| `/api/enquiry`     | Contact form endpoint (POST)                            |

## Editing content

**All copy lives in `content/*.json`.** Nothing is hard-coded in components, so
text, lists, contact details and testimonials can be changed without touching
TypeScript. Restart the dev server (or redeploy) and the change is live.

| File                       | What it holds                                             |
| -------------------------- | --------------------------------------------------------- |
| `content/site.json`        | Brand, navigation, founders, contact details, footer      |
| `content/home.json`        | Home page copy                                            |
| `content/solutions.json`   | The seven solutions and the ecosystem strip (shared)      |
| `content/crm.json`         | CRM page, including its dashboard figures                 |
| `content/erp.json`         | ERP page, modules, and the featured case study            |
| `content/about.json`       | About page                                                |
| `content/industries.json`  | Industries list and emerging focus                        |
| `content/contact.json`     | Contact page and the enquiry form's fields                |
| `content/testimonials.json`| Client testimonials (Reworthy, Suraksha City, M.E.S. Wadia) |

`lib/content.ts` is the only module that reads those files, and
`lib/content-types.ts` describes their shape. If an admin panel is added later,
it writes these same shapes and only `lib/content.ts` changes.

Icon names in the JSON (`"target"`, `"boxes"`, …) map to Lucide icons in
`components/ds/icon.tsx`. To use a new icon, add it to the map there first.

## Before launch

1. **Wire up the enquiry form.** Submissions are validated and logged but are
   not delivered anywhere yet. `lib/enquiry-delivery.ts` has a single marked
   `TODO` with ready-to-paste options for Resend or a webhook.
2. **Set the real domain.** `url` in `content/site.json` feeds canonical URLs,
   Open Graph tags, `sitemap.xml` and `robots.txt`.
3. **Consider founder photographs.** The About page currently uses initials
   plates where headshots would sit; they drop straight into `FounderRow`.

## Design system

The look is the "Industry" system from the approved design: a steel-blue accent
on a warm paper ground, Barlow Condensed over Barlow, and components drawn as
blueprint objects: square corners, hairline borders, and `+` registration marks
at every corner. Tokens are defined once at the top of `app/globals.css`.

- `components/ds/` holds the primitives (`Frame`, `Button`, `Section`, `Tag`,
  form controls, motion helpers). Build with these.
- `components/sections/` holds composed sections shared across pages.
- `components/three/` holds the 3D hero.
- `components/layout/` holds the header, footer and smooth scrolling.

Two deliberate departures from the source design: surfaces are lifted from grey
to paper-white with a fractal-noise grain over the page, and form fields sit on
pure white rather than a grey fill.

## Scrolling

Smooth scrolling is Lenis, mounted in `components/layout/smooth-scroll.tsx`.
Two constants at the top of that file control it:

- `LERP` (0.16) is how tightly the page tracks the wheel. Higher is snappier,
  lower glides for longer.
- `ENABLED` turns it off entirely and gives scrolling back to the browser.
  Nothing else on the site depends on Lenis, so this is a safe switch if the
  smoothing ever reads as lag.

The header's reading-progress rule is driven by a motion value rather than
React state, so scrolling commits no renders.

## Motion

Scroll reveals, staggers, counters and the magnetic buttons all live in
`components/ds/motion.tsx`; Lenis smooth scrolling is mounted in
`components/layout/smooth-scroll.tsx`. Every one of them checks
`prefers-reduced-motion` and renders the resting state instead of animating,
including the 3D hero, which starts its clock past the end of the entrance.

The hero chart (`components/three/growth-chart.tsx`) turns slowly and
continuously, springs the individual bar under the pointer, and can be dragged
to orbit with a mouse. It is loaded lazily, pauses when scrolled out of view,
and falls back to a flat SVG elevation where WebGL is unavailable.

## Assets

`scripts/generate-icons.mjs` regenerates `app/icon.png` and `app/apple-icon.png`
from `public/brand/mark.png`. Run it if the logo ever changes.


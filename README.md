# کوروش پارس — Kourosh Pars

Persian (RTL) flagship website for **Kourosh Pars (کوروش پارس)**, a Shiraz-based
outdoor advertising and digital services company.

Built with **Next.js (App Router) + TypeScript** and **Supabase** as the backend.

## Design direction

Neo-Art Deco · Luxury Editorial · Contemporary Architectural Design · Cinematic
Urban Cartography. Light-mode overall (warm ivory) with substantial navy and
emerald surfaces, restrained metallic-gold details, and bespoke vector artwork.

Brand tokens live in `src/app/globals.css`:

| Token   | Value     |
| ------- | --------- |
| Navy    | `#17304F` |
| Emerald | `#0C2B26` |
| Gold    | `#DCC46E` |
| Ivory   | `#F8F7F2` |

Typography: Vazirmatn (Persian), Marcellus (editorial display), Jost (Latin
labels) via `next/font`.

## Getting started

```bash
npm install
cp .env.example .env.local   # add your Supabase keys
npm run dev                  # http://localhost:3000
```

Without Supabase env vars the site still runs and renders the clearly labelled
sample dataset from `src/lib/data/sample.ts`. The contact form returns a clear
"not connected" message until Supabase is configured.

## Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/migrations/20261215000000_init.sql`
   (tables, RLS policies, grants), then `supabase/seed.sql` (sample data).
3. Copy Project URL and the publishable/anon key into `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
   ```

4. Reload the site. Billboards and portfolio read from Supabase; inquiries
   submitted through the form are inserted into `public.inquiries`.

### Security model

- RLS is enabled on every table.
- `billboards`, `billboard_images`, `portfolio_items`: `SELECT` only for
  `anon` / `authenticated`.
- `inquiries`: `INSERT` only for `anon` / `authenticated`; no public read,
  update or delete. Read inquiries from the Supabase dashboard / service role.
- The `service_role` key is never used in the app.

## Data rules (important)

No real inventory, coordinates, photography, prices, traffic figures or contact
details were supplied with the initial brief. Therefore:

- All billboard and portfolio records are flagged `is_sample = true` and the UI
  shows a **داده نمونه** badge. Replace them with verified records in Supabase.
- All billboard/portfolio/hero imagery is original inline SVG artwork
  (`src/components/art/`). Real photographs can be supplied per image via
  `billboard_images.url`; the gallery automatically renders them instead of the
  vector fallback.
- The official lion logo is `public/brand/logo-blue.png`. It is used as supplied
  (navy) on light surfaces and rendered white — shape untouched — on dark
  surfaces via `BrandEmblem` / `BrandEmblemSvg` in
  `src/components/BrandEmblem.tsx`. See `public/brand/README.md`.
- Contact details and social links are configured in `src/lib/site.ts`; empty
  values render as clearly labelled placeholders.
- The Shiraz map is a stylised brand map (not a navigational map). Marker
  positions come from `billboards.map_x` / `map_y` (0–1000 × 0–700).

## Project structure

```
src/
  app/
    layout.tsx            RTL shell, fonts, metadata
    globals.css           Design system and section styles
    page.tsx              Homepage composition
    api/inquiries/route.ts  Validated inquiry endpoint -> Supabase
  components/
    Header, Hero, Ticker, BillboardMap, Services,
    PortfolioGallery, Story, ContactSection, Footer
    BrandEmblem, BrandPattern, Reveal, Icons
    art/                  Bespoke SVG scenes and artwork
  lib/
    types.ts, fa.ts, site.ts
    supabase/server.ts    Server-side Supabase client
    data/content.ts       Supabase queries with sample fallback
    data/sample.ts        Labelled sample dataset
supabase/
  migrations/20261215000000_init.sql
  seed.sql
```

## Features

- Full RTL Persian experience with distinct display/body/label typography.
- Interactive, brand-styled Shiraz billboard map: drag to pan, zoom controls,
  double-click zoom, animated markers, smooth camera focus, keyboard-accessible
  markers and selection.
- Luxury listing panel with 4-view gallery (main / front / side / context),
  specs, status, sample labelling, and reservation CTA that pre-fills the
  contact form.
- Editorial services, filterable asymmetric portfolio, Shiraz story section,
  validated inquiry form backed by Supabase.
- Scroll reveals, hover motion, reduced-motion support, responsive layouts.
- No external image dependencies; all visuals are local SVG.

## Scripts

```bash
npm run dev     # development
npm run build   # production build
npm run start   # production server
npm run lint    # ESLint
```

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

Without Supabase env vars — or when the configured Supabase instance is not
reachable (e.g. local development without Docker) — the site switches to a
file-backed local fallback:

- Seed data comes from `src/lib/data/sample.ts` and is persisted to
  `.data/local-db.json` on first write. Admin map edits, billboard CRUD and
  inquiries are stored there.
- Uploaded billboard photos are saved under `.data/uploads/` and served from
  `/api/media/<filename>`.
- Admin login uses a signed HttpOnly cookie. Default local credentials are
  `admin@kouroshpars.ir` / `kourosh1404` (override with `ADMIN_EMAIL`,
  `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`). The login page shows a hint
  with these values while in local fallback mode.

This local mode is intended for development/demo; configure Supabase for
production.

## Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/migrations/20261215000000_init.sql`
   (tables, RLS policies, grants), then `supabase/seed.sql` (sample data).
3. Also run `supabase/migrations/20261221000000_admin_panel.sql` (admin users
   table, admin write policies, `billboard-photos` storage bucket + policies).
4. Copy Project URL and the publishable/anon key into `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
   ```

5. Create an admin user: add a user in Supabase Auth (email + password), then
   insert its UUID into `public.admin_users` (role `admin`):

   ```sql
   insert into public.admin_users (user_id, email, role)
   values ('<auth-user-uuid>', 'you@example.com', 'admin');
   ```

6. Reload the site. Billboards and portfolio read from Supabase; inquiries
   submitted through the form are inserted into `public.inquiries`; the admin
   panel signs in with Supabase Auth and writes through RLS-protected policies.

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
    admin/                Admin panel (dashboard, map editor, billboards, inquiries)
    api/inquiries/route.ts  Validated inquiry endpoint (Supabase or local store)
    api/admin/*           Authenticated admin API (CRUD, image upload, session)
    api/media/[filename]  Serves locally uploaded photos
  components/
    Header, Hero, Ticker, BillboardMap, Services,
    PortfolioGallery, Story, ContactSection, Footer
    BrandEmblem, BrandPattern, Reveal, Icons
    art/                  Bespoke SVG scenes and artwork
  lib/
    types.ts, fa.ts, site.ts
    supabase/server.ts    Server-side Supabase client
    data/content.ts       Public data access (Supabase / local fallback)
    data/server.ts        Billboards, images, inquiries + uploads (Supabase/local)
    data/local-store.ts   JSON file store + local uploads (.data/)
    admin/auth.ts         Supabase Auth + signed-cookie local admin session
    backend.ts            Supabase reachability probe
    map.ts                Shared map constants, camera and coordinate helpers
  components/admin/       Admin shell, map editor, tables
  components/map/         Shared MapScene + MapMarker used by storefront/admin
  proxy.ts                Next.js 16 proxy (protects /admin)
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
- No external image dependencies; all visuals are local (SVG artwork + local
  sample photographs).

## Admin panel

Open `/admin` and sign in. Features:

- **Dashboard** (`/admin`) — counts by status, image coverage, inquiries and
  active backend indicator.
- **Map editor** (`/admin/map`) — drag markers to move and auto-save positions
  on the 0–1000 × 0–700 map, pan/zoom the map, add or delete billboards, edit
  every field (code, title, location, coordinates, map position, status,
  dimensions, pricing, traffic, description, featured/sample flags, order) and
  manage the four photo views (`main`, `front`, `side`, `context`) by uploading
  a file, pasting an image URL, editing alt text or deleting the photo.
- **Billboards** (`/admin/billboards`) — searchable list with quick status
  change, thumbnails, image coverage and links to edit in the map.
- **Inquiries** (`/admin/inquiries`) — view and delete reservation/contact
  requests submitted from the site.
- **Storefront edit mode** — when signed in as admin, the public map shows an
  «ویرایش روی نقشه» toggle to drag and save marker positions directly and a
  link to the full admin editor. Changes are revalidated on the homepage.

In Supabase mode the admin session uses Supabase Auth cookies and admin writes
are governed by the RLS policies in `20261221000000_admin_panel.sql` (the
`service_role` key is still never used). In local fallback mode a signed
HttpOnly cookie protects `/admin` and API writes, and data/uploads live under
`.data/` (git-ignored).

## Scripts

```bash
npm run dev     # development
npm run build   # production build
npm run start   # production server
npm run lint    # ESLint
```

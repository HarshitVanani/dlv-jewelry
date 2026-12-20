# DLV Jewellery: a lab-grown diamond storefront with 3D, camera try-on and an Excel-driven admin

[![CI](https://github.com/HarshitVanani/dlv-jewelry/actions/workflows/ci.yml/badge.svg)](https://github.com/HarshitVanani/dlv-jewelry/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![three.js](https://img.shields.io/badge/three.js-r187-049ef4)
![MediaPipe](https://img.shields.io/badge/MediaPipe-try--on-0f9d58)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9a86e)](LICENSE)

**Live demo:** [dlv-jewelry.vercel.app](https://dlv-jewelry.vercel.app) · **Admin panel (read-only demo):** [/admin/login](https://dlv-jewelry.vercel.app/admin/login), then *Open the read-only demo*

A full online jewellery shop, built as a concept for a lab-grown diamond brand in Surat. Every piece can be turned in 3D,
tried on with the phone camera (rings, bracelets, earrings and pendants), and priced live from today’s gold rate. The shop
owner manages it all from an admin panel, including importing a whole stock list from Excel with photos.

> **Unofficial concept project.** Not affiliated with Dev Labtech Venture Ltd. Products, prices and photos are samples
> (photos: Unsplash, credited below).

![Home page](docs/screenshots/hero.webp)

---

## What it does

### For customers

| | |
|---|---|
| ![Showcase drawers](docs/screenshots/showcase.webp) | **Showcase drawers.** Pieces rest on velvet in pull-out drawers, with a jeweller’s loupe that follows the pointer. |
| ![Metal colour preview](docs/screenshots/viewer-rose.webp) | **Same piece in any gold.** The real product photo is recoloured on screen into yellow, rose or white gold, or the owner’s own photo in that metal is shown. |
| ![3D ring box](docs/screenshots/viewer-3d.webp) | **3D ring box.** Every piece is also built in 3D *from its data* (shape, carat, halo, pavé, plain gold…) with a diamond shader, and sits in a ring box that opens. |
| ![Camera try-on](docs/screenshots/tryon.webp) | **Camera try-on.** Live hand, face and body tracking puts rings on a chosen finger, bracelets on the wrist, and the *real photo* of an earring or pendant on the ear or neck. |

Also: a custom ring builder with a live 3D preview, a scroll-driven “anatomy of a solitaire” film, true-to-size carat
comparison, a lab-grown vs mined slider, a gift finder, an engraving preview, a bag that prices itself from the gold rate,
WhatsApp ordering, and enquiry forms on every piece, the bag, the ring builder and a callback section.

### For the shop owner (admin panel)

| | |
|---|---|
| ![Excel import](docs/screenshots/admin-import.webp) | **Import a stock sheet.** Upload any Excel/CSV plus a ZIP of photos. Columns are recognised whatever the shop calls them (“Design No”, “Net Wt”, “Dia Ct”, “MC/gm”…), missing values are worked out (net weight from gross, diamond value from rate × carat), photos are matched by product code, and every row is checked before anything is saved. One transaction, one-click undo. |
| ![Products](docs/screenshots/admin-products.webp) | **Products.** Search, show or hide, edit, reorder photos, add photos in other metal colours, and download an Excel **backup** that can be imported back. |
| ![Try-on picture](docs/screenshots/admin-tryon-picture.webp) | **Try-on picture.** The site cuts the piece out of its photo automatically and shows the owner what customers will wear, or takes a transparent PNG. |
| ![Gold rate](docs/screenshots/admin-rates.webp) | **Gold rate.** Type today’s rate, or follow the market rate plus a store premium. Every price on the site follows. |
| ![Enquiries](docs/screenshots/admin-enquiries.webp) | **Enquiries inbox.** Customers ask about a piece, send their bag or a custom ring design, or request a callback. Each lands here with what they were looking at, one-tap WhatsApp/call replies, a status (new, contacted, closed), private notes and an Excel export. |
| ![Banners](docs/screenshots/admin-banners.webp) | **Banners & offers.** A message bar on every page and offer cards on the home page, with start and end times in India time so they switch on and off by themselves. |

Also in the panel: **Reviews** (real customer reviews only: the owner confirms each one was agreed to, and placeholders
show until the first is added) and **Settings** (WhatsApp number, phone, email, address, hours and links used across the site).

<img src="docs/screenshots/mobile.webp" alt="The shop on a phone" width="560">

---

## How it works (the interesting parts)

- **Prices are never typed in.** A piece stores gold weight, purity, making charge per gram and diamond value; the price is
  `gold × rate × purity + making + diamonds + 3% GST`, so one rate change re-prices the whole shop (`lib/catalog.ts`).
- **Jewellery built from data.** `lib/three/jewels.ts` generates each piece procedurally: brilliant, step and pear cuts,
  claw settings, halos, pavé bands, hoops, bangles, chains. Imported products get their 3D style read from their name and
  description, so a “Pear Double-Halo Ring” is drawn as one.
- **Try-on.** MediaPipe Hands, Face Mesh and Pose run in the browser (self-hosted models, nothing uploaded). Invisible
  “occluder” cylinders around the fingers and wrist hide the parts of a ring or bracelet that would be behind the skin, and
  the exposure follows the room’s brightness (`lib/tryon/TryOnStage.ts`).
- **Photo cut-out** (`lib/photo/cutout.ts`): grows the background in from the photo’s edges through similar colours,
  ignores soft shadows, closes gaps, keeps one earring of a pair (splitting touching pairs at the thinnest column), trims a
  pendant’s chain by row density, and refuses photos whose background is too busy, falling back to 3D.
- **Gold recolouring** (`lib/photo/recolour.ts`): gold is the only warm, saturated colour in a jewellery photo, so those
  pixels get the target metal’s hue and saturation while keeping their brightness; diamonds and neutral backgrounds are left
  alone. White-gold photos can’t be recoloured reliably, so those metals stay off until real photos are added.
- **Excel import** (`lib/admin/sheet-map.ts`, `app/admin/import-actions.ts`): fuzzy column matching with a manual override,
  “Carat” read as purity or diamond weight depending on its values, Indian number formats (`1,40,000`, `3,20`), photo
  matching that never gives `RG-10` the photos of `RG-101`, and an import log for undo.

```mermaid
flowchart LR
  B[Browser] -->|pages, server actions| N[Next.js 16 on Vercel]
  B -->|camera frames stay on the device| M[MediaPipe + three.js]
  N -->|products, rates, imports, login attempts| P[(Neon Postgres)]
  N -->|product photos| BL[(Vercel Blob)]
  A[Owner] -->|Excel + photos| B
  N -->|cached catalogue, revalidated on every admin change| B
```

---

## Built to production standards

| Check | How |
|---|---|
| Authentication | Single owner password compared in constant time; HMAC-signed, httpOnly, SameSite cookie |
| Authorisation | Every admin page, server action and API checks the session; the **read-only demo** role is refused on the server for every change |
| Input validation | Shared checker for the form and imports; all SQL is parameterised |
| Database transactions | Imports and undo run in one transaction |
| Rate limiting | 5 wrong passwords per IP per 15 minutes; 5 enquiries per visitor per hour plus a bot trap; stored in Postgres |
| Error handling | Friendly 404, error and global-error pages; admin actions return clear messages |
| Automated tests | **42 unit tests** (Vitest) + **20 end-to-end tests** (Playwright: storefront, admin, content and enquiries, security; storefront also on a phone viewport) |
| Privacy | Visitors’ IPs are never stored (only a keyed hash for rate limiting); the public demo masks every customer name, number and message; closed enquiries are deleted after a year |
| Secret management | Environment variables only (`.env.example`); nothing secret in the repo |
| Dependency scanning | `npm audit` fails CI on high/critical; Dependabot weekly; **0 known vulnerabilities** |
| Database migrations | Versioned, run once each inside a transaction, guarded by an advisory lock (`lib/server/migrations.ts`) |
| Deployment pipeline | GitHub Actions (lint, types, tests, audit, build, e2e against Postgres) + Vercel deploy on push |
| Monitoring & logging | Vercel Analytics + Speed Insights; structured JSON event logs (logins, imports, uploads, edits) |
| Performance | Fonts self-hosted, 3D scenes start after first paint and pause off-screen, images resized client-side |
| Accessibility | Lighthouse **100** (home, try-on, custom builder); keyboard support, labels, WCAG AA contrast |
| SEO | Lighthouse **100**; metadata, Open Graph image, `sitemap.xml`, `robots.txt` |
| Security headers | Content-Security-Policy, HSTS, X-Frame-Options, Permissions-Policy (camera only for this site) |
| Backup & recovery | One-click Excel backup that re-imports, import undo, Neon point-in-time restore (window depends on plan) |
| Rollback | Vercel instant rollback to any previous deployment |
| Code review | Pull-request template and CI checks on every PR |
| Security testing | E2E tests for forged cookies, unauthenticated APIs, demo write attempts, login lockout and headers |

---

## Run it locally

Requires Node.js 22+.

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL, ADMIN_PASSWORD, ADMIN_SECRET
npm run dev                  # http://localhost:3000
```

Without `DATABASE_URL` the shop runs on built-in sample products (admin disabled). Tables are created on first use.

**Try the import:** sign in at `/admin`, then use `docs/sample-data/DLV-sample-stock.xlsx`. Run `Download-photos.bat`
(Windows) or `download-photos.sh` (macOS/Linux) next to it to fetch the matching photos as `DLV-photos.zip`.

```bash
npm run lint && npm run typecheck   # static checks
npm test                            # unit tests
npm run build && npm run test:e2e   # end-to-end (needs DATABASE_URL, ADMIN_PASSWORD, ADMIN_SECRET, ADMIN_DEMO=1)
```

### Deploy on Vercel

1. Import the repo in Vercel.
2. Add **Neon Postgres** and **Vercel Blob** from the Storage tab (they set their own variables).
3. Add `ADMIN_PASSWORD`, `ADMIN_SECRET` (`openssl rand -hex 32`) and, for the public demo login, `ADMIN_DEMO=1`.
4. Turn on Analytics and Speed Insights in the project if you want them.

## Project layout

```
app/                 pages (shop, try-on, custom builder, admin) and API routes
app/components/store storefront UI
lib/three/           3D engine: jewellery geometry, materials, ring box, hero scene
lib/tryon/           camera try-on: MediaPipe tracking and the 3D/photo overlay
lib/photo/           photo recolouring and cut-out
lib/admin/           spreadsheet reading, column mapping, validation
lib/server/          database, migrations, auth, rate limit, logging
tests/               unit (Vitest) and end-to-end (Playwright) tests
docs/                screenshots, sample data, hero film notes
```

## Credits

Built by **Harshit Vanani** ([@HarshitVanani](https://github.com/HarshitVanani)).

Sample product photos from [Unsplash](https://unsplash.com) (Unsplash License) by Jenna Day, Sabrianna,
i am not cheerleader, Deena Englard, Diego Castañeda, PRAHANT STUDIO, Bench Lewish, Shubhi Verma, Nataliya Melnychuk,
Samar Ahmad, mansi shah, Zayed Ahmed Zadu and Andrey Ilkevich; try-on portrait by Raamin ka. Per-photo links are in the
*Photo credits* sheet of `docs/sample-data/DLV-sample-stock.xlsx`. Hand, face and pose models:
[MediaPipe](https://github.com/google-ai-edge/mediapipe) (Apache 2.0).

Code under the [MIT License](LICENSE). Brand names and photos keep their own terms.

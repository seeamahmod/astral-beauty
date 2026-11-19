# Astrál Beauty

An animated, secure and fully responsive beauty e-commerce site built from the **Astrál Beauty Product Landing Page** Figma design with React, Vite and Tailwind CSS. It includes the designed home page, a complete shop with product pages, bag, checkout with seven demo payment methods, printable receipts and order tracking, plus company, journal, contact, FAQ and policy pages.

**Live site:** [astral-beauty.vercel.app](https://astral-beauty.vercel.app)

![React](https://img.shields.io/badge/React-19-149eca) ![Vite](https://img.shields.io/badge/Vite-8-646cff) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8) ![License: MIT](https://img.shields.io/badge/License-MIT-green)

## Features

- **Faithful home page** built from the Figma frames at 1366, 1440, 1920 and 2560 px: a 1320 px centred content column with full-bleed bands that stretch on wide screens, using the original design imagery.
- **Parallax everywhere it counts**: layered hero (images drift and rotate at different speeds, the giant wordmark sinks, pointer tilt on desktop), a scroll-driven image strip, a full-bleed “Your Beauty, Elevated” band, images drifting inside their frames, and parallax page banners.
- **Motion with purpose**: word-by-word headline reveals, a scroll-filled intro paragraph, curtain image reveals, animated counters, spring wishlist hearts, a sliding bag drawer, a circular-wipe mobile menu, a search overlay and page transitions. All of it honours `prefers-reduced-motion`.
- **A real shop**: product pages with photo galleries, hover-zoom, quantity, wishlist, related products, a persistent bag with a free-shipping meter, and a full bag page.
- **Seven payment methods (demo mode)**: card, Google Pay, Apple Pay, PayPal, bKash, bank transfer and cash on delivery. Each asks for digits only and accepts any made-up numbers, so nothing is ever charged. Only the last four digits leave the browser, and the server re-prices every order from its own catalog.
- **Receipts and tracking**: every order gets an unguessable number (e.g. `AST-7K3QF9XM`) and is stored in Supabase. The thank-you page shows a full, printable receipt, and customers can follow their order on `/track` with their order number and email. Change an order's `status` in the Supabase table editor and the timeline updates automatically.
- **A 109-product shop** with category filters, search, sorting and pagination (12 per page, kept in the URL).
- **Inner pages with their own photography**: every inner-page image is unique and chosen to match the warm, editorial style of the home page.
- **Nucleo icons** (core outline, social-media and credit-card sets) — the same icons were swapped into the Figma file.
- **Touch-aware**: Tailwind v4 only applies `hover:` styles on devices that can hover, the “Add to bag” button is always visible on touch screens, and pointer-only effects (tilt, image zoom) never fire on phones.
- **Accessible**: skip link, landmarks, focus-visible rings, labelled forms with inline errors, `aria-live` status messages and keyboard-friendly dialogs.
- **Hardened by default**: strict CSP, HSTS, frame-blocking and isolation headers; same-origin, size-limited, rate-limited and honeypot-protected APIs. See [SECURITY.md](SECURITY.md).

## Pages

| Route | Page |
| --- | --- |
| `/` | Home (Figma design) |
| `/shop` | Shop — filter by `?category=`, search `?q=`, sort `?sort=` |
| `/product/:id` | Product details |
| `/cart` · `/checkout` · `/checkout/success` | Bag, secure checkout, confirmation |
| `/wishlist` | Saved products |
| `/about` | Company — story, values, team |
| `/blog` · `/blog/:slug` | Beauty journal and articles |
| `/contact` | Contact form and store details |
| `/faq` | Searchable FAQ |
| `/privacy` · `/terms` · `/shipping` · `/license` | Policies |

## Design tokens

Every colour, space, radius, size, type and motion value lives in [`src/index.css`](src/index.css) (`@theme` + `:root`) and mirrors the **Astrál Tokens** variable collection in Figma. Each Figma text style (Display/XL, Headline/LG, Body/MD, Button/LG …) has a matching `t-*` utility class, e.g. `t-display-md`, `t-headline-lg`, `t-body-md`, `t-button-lg`.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build (checks headers are in sync first)
npm run preview    # serve the build with the production security headers
```

The `/api` functions run on Vercel. To run them locally use `vercel dev`.

### Environment variables

Copy [`.env.example`](.env.example) — it documents every variable. Set them in **Vercel → Settings → Environment Variables** and redeploy.

| Feature | What it needs |
| --- | --- |
| Order storage & tracking | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ORDERS_API_SECRET` |
| Cash on delivery | on by default (`COD_ENABLED=false` to disable) |
| Order notifications (optional) | `CONTACT_WEBHOOK_URL` |

**Testing an order:** add something to your bag, fill in the checkout and type any numbers in the payment fields (for example card `4242 4242 4242 4242`, expiry `12/28`, CVC `123`).

## Project structure

```
astral-beauty/
├── api/                  # Vercel functions: order, track, contact, newsletter + shared guards
├── public/               # favicon, robots.txt
├── scripts/              # image optimiser, vercel.json header sync
├── security-headers.js   # single source of truth for HTTP security headers
├── src/
│   ├── assets/home/      # Figma design imagery (home page only)
│   ├── assets/inner/     # unique inner-page photography
│   ├── components/       # Header, Footer, overlays, ProductCard, motion primitives, Nucleo icons
│   ├── context/          # cart, wishlist, toasts
│   ├── data/             # product catalog (shared with the API), blog posts
│   └── pages/            # one file per route
└── vercel.json           # SPA rewrites + headers (generated)
```

## Credits

- Design: Astrál Beauty Product Landing Page (Figma), designed by SeeamAhmod.
- Inner-page photography: [Unsplash](https://unsplash.com) contributors, used under the Unsplash License.
- Icons: [Nucleo](https://nucleoapp.com).
- Typeface: Inter Tight (SIL Open Font License).

## License

[MIT](LICENSE) © 2026 Seeam Ahmod

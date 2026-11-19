# Astrál Beauty

An animated, secure and fully responsive beauty e-commerce site built from the **Astrál Beauty Product Landing Page** Figma design with React, Vite and Tailwind CSS. It includes the designed home page, a complete shop with product pages, bag and checkout (Stripe + PayPal), plus company, journal, contact, FAQ and policy pages.

**Live site:** [astra-beauty-three.vercel.app](https://astra-beauty-three.vercel.app)

![React](https://img.shields.io/badge/React-19-149eca) ![Vite](https://img.shields.io/badge/Vite-8-646cff) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8) ![Stripe](https://img.shields.io/badge/Payments-Stripe%20%2B%20PayPal-635bff) ![License: MIT](https://img.shields.io/badge/License-MIT-green)

## Features

- **Faithful home page** built from the Figma frames at 1366, 1440, 1920 and 2560 px: a 1320 px centred content column with full-bleed bands that stretch on wide screens, using the original design imagery.
- **Parallax everywhere it counts**: layered hero (images drift and rotate at different speeds, the giant wordmark sinks, pointer tilt on desktop), a scroll-driven image strip, a full-bleed “Your Beauty, Elevated” band, images drifting inside their frames, and parallax page banners.
- **Motion with purpose**: word-by-word headline reveals, a scroll-filled intro paragraph, curtain image reveals, animated counters, spring wishlist hearts, a sliding bag drawer, a circular-wipe mobile menu, a search overlay and page transitions. All of it honours `prefers-reduced-motion`.
- **A real shop**: 18 products with category filters, live search, sorting, product pages with hover-zoom, quantity, wishlist, related products, a persistent bag with a free-shipping meter, and a full bag page.
- **Seven payment methods**
  - **Credit / Debit Card, Google Pay, Apple Pay** — via **Stripe Checkout** on Stripe's PCI-DSS hosted page. The serverless function re-prices every order from the server-side catalog, so the browser can't change what is charged.
  - **PayPal** — PayPal balance, Pay Later and cards via the official JS SDK (sandbox by default).
  - **bKash** — official Tokenized Checkout API (redirect + server-side execute) when merchant credentials are set, or a manual *Send Money + transaction ID* flow with just a merchant number.
  - **Bank transfer** and **Cash on delivery** — orders are validated and re-priced on the server, given an unguessable reference (e.g. `AST-7K3QF9XM`) and forwarded to your webhook.
- **Orders, emails and tracking**: every order gets an unguessable number (e.g. `AST-7K3QF9XM`) and is stored in Supabase; customers receive a branded confirmation email with an itemised receipt (also attached), and can follow their order on `/track` with their order number + email. Change an order's `status` in the Supabase table editor and the timeline updates automatically.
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

| Method | What it needs |
| --- | --- |
| Card / Google Pay / Apple Pay | `STRIPE_SECRET_KEY` |
| PayPal | nothing for sandbox; `VITE_PAYPAL_CLIENT_ID` for live |
| bKash (online) | `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD` (+ `BKASH_BASE_URL` for production) |
| bKash (manual) | `BKASH_MERCHANT_NUMBER` |
| Bank transfer | works out of the box; `BANK_*` to show account details |
| Cash on delivery | on by default (`COD_ENABLED=false` to disable) |
| Order storage & tracking | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ORDERS_API_SECRET` |
| Confirmation + receipt emails | `SMTP_USER`, `SMTP_PASS` (Gmail App Password) |
| PayPal server verification | `PAYPAL_CLIENT_SECRET` |
| Order notifications | `CONTACT_WEBHOOK_URL` |

**Testing payments:** with a Stripe test key, pay with card `4242 4242 4242 4242`, any future date and any CVC. For PayPal sandbox, log in with a sandbox buyer account from the PayPal developer dashboard.

## Project structure

```
astral-beauty/
├── api/                  # Vercel functions: checkout (Stripe), contact, newsletter + shared guards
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

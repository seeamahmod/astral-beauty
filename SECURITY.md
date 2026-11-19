# Security

## What is in place

**HTTP headers** (defined once in `security-headers.js`, mirrored into `vercel.json` and checked on every build):

- `Content-Security-Policy` — scripts, images, fonts and API calls only from this site; no frames or plugins; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`; `upgrade-insecure-requests`.
- `Strict-Transport-Security` (2 years, preload), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy` disabling camera, microphone, geolocation, payment and other sensors.
- `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`.

**Payments (demo mode)**

- Checkout accepts any made-up numbers for every payment method and charges nothing.
- Full card or account numbers, CVCs, PINs and OTPs never leave the browser. Only the last four digits are sent, for the receipt.
- `/api/order` ignores any price sent by the browser. It accepts only product ids and quantities, re-prices them from `src/data/catalog.js` and caps quantities.

**Orders**

- Orders live in a private Supabase schema. The API can reach them only through three `SECURITY DEFINER` functions, each gated by a server-only secret.
- Order tracking needs both the unguessable order number and the email used at checkout.

**APIs** (`/api/order`, `/api/track`, `/api/contact`, `/api/newsletter`)

- `POST` + `application/json` only, small body limits, same-origin `Origin` check.
- Per-IP rate limiting, honeypot fields, strict validation and control-character stripping.
- Responses are sent with `Cache-Control: no-store`.

**Client**

- Bag and wishlist in `localStorage` are re-validated against the catalog on load, so tampered storage can’t inject products or prices.
- No analytics, trackers or third-party cookies.

## Reporting a vulnerability

Please email **help@astralbeauty.com** with details. Do not open a public issue for security problems.

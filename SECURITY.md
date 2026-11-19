# Security

## What is in place

**HTTP headers** (defined once in `security-headers.js`, mirrored into `vercel.json` and checked on every build):

- `Content-Security-Policy` — scripts only from this site and PayPal (plus the hash of PayPal’s single bootstrap script); frames only from PayPal; no plugins; `frame-ancestors 'none'`; `base-uri 'self'`; `upgrade-insecure-requests`.
- `Strict-Transport-Security` (2 years, preload), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy` disabling camera, microphone, geolocation and other sensors; payment allowed only for this site and PayPal.
- `Cross-Origin-Opener-Policy: same-origin-allow-popups` (PayPal’s approval popup needs to talk back), `Cross-Origin-Resource-Policy: same-origin`.

**Payments**

- Card data never touches this site. Stripe Checkout and PayPal collect payment details on their own PCI-DSS Level 1 pages.
- `/api/checkout` ignores any price sent by the browser. It accepts only product ids and quantities, re-prices them from `src/data/catalog.js`, caps quantities and builds the Stripe session server-side. The Stripe secret key exists only in Vercel’s server environment.
- Redirect URLs are built from `SITE_URL` or a validated host header.

**APIs** (`/api/contact`, `/api/newsletter`, `/api/checkout`)

- `POST` + `application/json` only, 8 KB body limit, same-origin `Origin` check.
- Per-IP rate limiting, honeypot fields, strict validation and control-character stripping.
- Responses never echo user input and are sent with `Cache-Control: no-store`.

**Client**

- Bag and wishlist in `localStorage` are re-validated against the catalog on load, so tampered storage can’t inject products or prices.
- No analytics, trackers or third-party cookies.

## Reporting a vulnerability

Please email **hello@astralbeauty.com** with details. Do not open a public issue for security problems.

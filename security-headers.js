// Single source of truth for HTTP security headers.
// Used by vite.config.js (dev/preview) and mirrored in vercel.json (production).
// Run `npm run check:headers` to verify both stay in sync.
//
// PayPal's JS SDK is the only third-party script; it needs its own origins for the
// script, the button iframes, API calls and images. Stripe Checkout is a full-page
// redirect to checkout.stripe.com, so it needs nothing here.

const paypal = ['https://www.paypal.com', 'https://www.sandbox.paypal.com']

export const contentSecurityPolicy = [
  "default-src 'self'",
  // The hash allow-lists the one small inline bootstrap script the PayPal SDK injects.
  `script-src 'self' 'sha256-n8SeBQJ44hfg74TlDOKj4U2ORkgMfIj5ms8CC25yEBk=' ${paypal.join(' ')}`,
  // The PayPal SDK injects a small <style> for its button container.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.paypalobjects.com https://t.paypal.com https://www.paypal.com https://www.sandbox.paypal.com",
  "font-src 'self'",
  `connect-src 'self' ${paypal.join(' ')} https://api-m.paypal.com https://api-m.sandbox.paypal.com`,
  "media-src 'none'",
  "object-src 'none'",
  `frame-src ${paypal.join(' ')}`,
  "frame-ancestors 'none'",
  "worker-src 'none'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
  'upgrade-insecure-requests',
].join('; ')

export const securityHeaders = {
  'Content-Security-Policy': contentSecurityPolicy,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(self "https://www.paypal.com" "https://www.sandbox.paypal.com"), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), usb=(), xr-spatial-tracking=(), interest-cohort=()',
  // PayPal approves payments in a popup, which must be able to talk back to the opener.
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-DNS-Prefetch-Control': 'off',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Origin-Agent-Cluster': '?1',
}

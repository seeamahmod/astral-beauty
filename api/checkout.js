// POST /api/checkout — creates a Stripe Checkout Session.
// Prices always come from the server-side catalog; the browser only sends ids + quantities.
// Card data never touches this site: customers pay on Stripe's PCI-DSS hosted page.
import Stripe from 'stripe'
import { guard, send, clean, EMAIL_RE } from './_lib.js'
import { priceCart } from '../src/data/catalog.js'

const COUNTRIES = ['US', 'CA', 'GB', 'IE', 'FR', 'DE', 'ES', 'IT', 'NL', 'SE', 'DK', 'NO', 'CH', 'AU', 'NZ', 'AE', 'SG', 'JP', 'IN', 'BD']

function siteOrigin(req) {
  const configured = (process.env.SITE_URL || '').replace(/\/$/, '')
  if (/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(configured)) return configured
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return null
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  return `${local ? 'http' : 'https'}://${host}`
}

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 15, name: 'checkout' })
  if (!body) return

  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    return send(res, 503, { ok: false, code: 'stripe_not_configured', error: 'Card payments are being set up. Please use PayPal for now.' })
  }

  const { lines, shipping } = priceCart(body.items)
  if (!lines.length) return send(res, 422, { ok: false, error: 'Your bag is empty.' })
  const origin = siteOrigin(req)
  if (!origin) return send(res, 400, { ok: false, error: 'Invalid request' })
  const email = clean(body.email, 254)

  try {
    const stripe = new Stripe(key)
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lines.map(({ product, qty }) => ({
        quantity: qty,
        price_data: {
          currency: 'usd',
          unit_amount: product.price,
          product_data: { name: product.name, metadata: { id: product.id } },
        },
      })),
      shipping_address_collection: { allowed_countries: COUNTRIES },
      shipping_options: [
        {
          shipping_rate_data: {
            display_name: shipping === 0 ? 'Free worldwide shipping' : 'Standard worldwide shipping',
            type: 'fixed_amount',
            fixed_amount: { amount: shipping, currency: 'usd' },
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 3 },
              maximum: { unit: 'business_day', value: 7 },
            },
          },
        },
      ],
      ...(EMAIL_RE.test(email) ? { customer_email: email } : {}),
      success_url: `${origin}/checkout/success?provider=stripe&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?cancelled=1`,
    })
    return send(res, 200, { ok: true, url: session.url })
  } catch {
    return send(res, 502, { ok: false, error: 'We could not start the payment. Please try again.' })
  }
}

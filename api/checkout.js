// POST /api/checkout — creates a Stripe Checkout Session.
// Prices always come from the server-side catalog; the browser only sends ids + quantities.
// Card data never touches this site: customers pay on Stripe's PCI-DSS hosted page.
import Stripe from 'stripe'
import { guard, send, clean, EMAIL_RE, siteOrigin, orderRef } from './_lib.js'
import { saveOrder, lineItems } from './_orders.js'
import { priceCart } from '../src/data/catalog.js'

const COUNTRIES = ['US', 'CA', 'GB', 'IE', 'FR', 'DE', 'ES', 'IT', 'NL', 'SE', 'DK', 'NO', 'CH', 'AU', 'NZ', 'AE', 'SG', 'JP', 'IN', 'BD']

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 15, name: 'checkout' })
  if (!body) return

  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    return send(res, 503, { ok: false, code: 'stripe_not_configured', error: 'Card payments are being set up. Please use PayPal for now.' })
  }

  const { lines, subtotal, shipping, total } = priceCart(body.items)
  if (!lines.length) return send(res, 422, { ok: false, error: 'Your bag is empty.' })
  const origin = siteOrigin(req)
  if (!origin) return send(res, 400, { ok: false, error: 'Invalid request' })
  const email = clean(body.email, 254).toLowerCase()
  if (!EMAIL_RE.test(email)) return send(res, 422, { ok: false, error: 'Please enter a valid email address.' })
  const ref = orderRef()
  const METHODS = { card: 'card', googlepay: 'googlepay', applepay: 'applepay' }
  const method = METHODS[clean(body.method, 12)] || 'card'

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
      customer_email: email,
      client_reference_id: ref,
      metadata: { ref },
      success_url: `${origin}/checkout/success?provider=stripe&ref=${ref}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?cancelled=1`,
    })
    await saveOrder({
      ref, email, customer: { email }, method, status: 'pending_payment', payment_status: 'pending',
      provider_ref: `stripe:${session.id}`, items: lineItems(lines), subtotal, shipping, total, currency: 'USD',
    })
    return send(res, 200, { ok: true, url: session.url, ref })
  } catch {
    return send(res, 502, { ok: false, error: 'We could not start the payment. Please try again.' })
  }
}

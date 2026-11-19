// POST /api/confirm — finalises orders paid with Stripe or PayPal.
//   { provider: 'stripe', sessionId }                      -> verifies the Checkout Session is paid
//   { provider: 'paypal', orderId, email, items, shipping } -> records a captured PayPal order
// On success the order is marked paid (once) and the confirmation + receipt email is sent.
import Stripe from 'stripe'
import { guard, send, clean, EMAIL_RE, siteOrigin, orderRef } from './_lib.js'
import { saveOrder, updateOrder, lineItems } from './_orders.js'
import { sendOrderEmail } from './_email.js'
import { priceCart } from '../src/data/catalog.js'

const PAYPAL_API = process.env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'

async function paypalOrder(id) {
  const { VITE_PAYPAL_CLIENT_ID: cid, PAYPAL_CLIENT_SECRET: secret } = process.env
  if (!cid || !secret) return null // cannot verify without REST credentials
  const tok = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${cid}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(10000),
  }).then((r) => r.json())
  return fetch(`${PAYPAL_API}/v2/checkout/orders/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${tok.access_token}` },
    signal: AbortSignal.timeout(10000),
  }).then((r) => r.json())
}

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 20, name: 'confirm' })
  if (!body) return
  const origin = siteOrigin(req)

  if (body.provider === 'stripe') {
    const key = process.env.STRIPE_SECRET_KEY
    const sessionId = clean(body.sessionId, 200)
    if (!key || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return send(res, 400, { ok: false, error: 'Invalid session' })
    try {
      const session = await new Stripe(key).checkout.sessions.retrieve(sessionId)
      const ref = session.metadata?.ref
      if (session.payment_status !== 'paid' || !ref) return send(res, 402, { ok: false, error: 'Payment not completed.' })
      const current = await updateOrder(ref, {}) // read without changing
      if (current && current.status === 'pending_payment') {
        const order = await updateOrder(ref, { status: 'placed', paymentStatus: 'paid', note: 'Paid with Stripe' })
        if (order) await sendOrderEmail(order, origin)
      }
      return send(res, 200, { ok: true, ref })
    } catch {
      return send(res, 502, { ok: false, error: 'Could not confirm the payment.' })
    }
  }

  if (body.provider === 'paypal') {
    const orderId = clean(body.orderId, 40)
    const email = clean(body.email, 254).toLowerCase()
    if (!/^[A-Z0-9]{8,40}$/.test(orderId) || !EMAIL_RE.test(email)) return send(res, 400, { ok: false, error: 'Invalid request' })
    const { lines, subtotal, shipping, total } = priceCart(body.items)
    if (!lines.length) return send(res, 422, { ok: false, error: 'Your bag is empty.' })

    let paymentStatus = 'awaiting_verification'
    try {
      const pp = await paypalOrder(orderId)
      if (pp) {
        const amount = Math.round(Number(pp.purchase_units?.[0]?.amount?.value || 0) * 100)
        paymentStatus = pp.status === 'COMPLETED' && amount === total ? 'paid' : 'awaiting_verification'
      }
    } catch { /* keep awaiting_verification */ }

    const s = body.shipping && typeof body.shipping === 'object' ? body.shipping : {}
    const a = s.address && typeof s.address === 'object' ? s.address : {}
    const customer = {
      email,
      name: clean(s.name?.full_name, 80),
      line1: [clean(a.address_line_1, 120), clean(a.address_line_2, 120)].filter(Boolean).join(', '),
      city: clean(a.admin_area_2, 60),
      postal: clean(a.postal_code, 12),
      country: clean(a.country_code, 2).toUpperCase(),
    }
    const order = {
      ref: orderRef(), email, customer, method: 'paypal', status: 'placed', payment_status: paymentStatus,
      provider_ref: `paypal:${orderId}`, items: lineItems(lines), subtotal, shipping, total, currency: 'USD',
      created_at: new Date().toISOString(),
    }
    try {
      const saved = await saveOrder(order)
      if (saved?.existing) return send(res, 200, { ok: true, ref: saved.ref })
      if (saved) order.ref = saved.ref
    } catch {
      return send(res, 502, { ok: false, error: 'We could not save your order.' })
    }
    await sendOrderEmail(order, origin)
    return send(res, 200, { ok: true, ref: order.ref })
  }

  return send(res, 400, { ok: false, error: 'Unknown provider' })
}

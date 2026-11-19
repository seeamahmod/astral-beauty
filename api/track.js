// POST /api/track — order lookup for customers. Needs the order number AND the checkout email,
// so order numbers alone can't be used to read someone else's order.
import { guard, send, clean, EMAIL_RE } from './_lib.js'
import { trackOrder, ordersConfigured } from './_orders.js'

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 20, name: 'track' })
  if (!body) return
  if (!ordersConfigured()) return send(res, 503, { ok: false, error: 'Order tracking is temporarily unavailable.' })
  const ref = clean(body.ref, 20).toUpperCase().replace(/\s+/g, '')
  const email = clean(body.email, 254).toLowerCase()
  if (!/^AST-[A-Z0-9]{8}$/.test(ref)) return send(res, 422, { ok: false, errors: { ref: 'Order numbers look like AST-7K3QF9XM.' } })
  if (!EMAIL_RE.test(email)) return send(res, 422, { ok: false, errors: { email: 'Please enter the email you used at checkout.' } })
  try {
    const order = await trackOrder(ref, email)
    if (!order) return send(res, 404, { ok: false, error: 'We couldn’t find an order with that number and email.' })
    return send(res, 200, { ok: true, order })
  } catch {
    return send(res, 502, { ok: false, error: 'Tracking is unavailable right now. Please try again.' })
  }
}

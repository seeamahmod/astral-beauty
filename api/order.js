// POST /api/order — places an order for every payment method.
// Payments are in demo mode: the shopper types any numbers, nothing is charged, and the browser only
// ever sends the last four digits (never a full card/account number, CVC, PIN or OTP).
// Prices are always re-calculated from the server catalog so the browser can't change the total.
import { guard, send, clean, forward, orderRef } from './_lib.js'
import { saveOrder, lineItems, readCustomer } from './_orders.js'
import { priceCart } from '../src/data/catalog.js'
import { PAYMENT_IDS, isMethodAvailable } from '../src/data/payments.js'

const METHODS = new Set(PAYMENT_IDS)

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 6, name: 'order' })
  if (!body) return
  if (clean(body.website, 100)) return send(res, 200, { ok: true, ref: orderRef() }) // honeypot

  const method = clean(body.method, 20)
  if (!METHODS.has(method)) return send(res, 422, { ok: false, error: 'Unsupported payment method.' })
  if (method === 'cod' && process.env.COD_ENABLED === 'false') return send(res, 422, { ok: false, error: 'Cash on delivery is not available.' })

  const { customer, errors } = readCustomer(body)
  // Bangladesh: inside or outside Dhaka sets the delivery charge.
  customer.area = customer.country === 'BD' ? (clean(body.address?.area, 10) === 'dhaka' ? 'dhaka' : 'outside') : null
  const { lines, subtotal, discount, shipping, total, coupon } = priceCart(body.items, clean(body.coupon, 24), { country: customer.country, area: customer.area })
  if (!lines.length) return send(res, 422, { ok: false, error: 'Your bag is empty.' })
  const last4 = clean(body.last4, 4)
  if (method !== 'cod' && !/^\d{4}$/.test(last4)) errors.payment = 'Please enter your payment details.'
  if (coupon?.error) errors.coupon = `Coupon ${coupon.code}: ${coupon.error}`
  if (!errors.country && !isMethodAvailable(method, customer.country)) errors.payment = 'This payment method isn’t available for your delivery country.'
  if (Object.keys(errors).length) return send(res, 422, { ok: false, errors })

  const order = {
    ref: orderRef(),
    email: customer.email,
    customer: { ...customer, payment: method === 'cod' ? null : { last4, demo: true }, ...(coupon ? { coupon: coupon.code, discount } : {}) },
    method,
    status: 'placed',
    payment_status: method === 'cod' ? 'pay_on_delivery' : 'paid',
    provider_ref: null,
    items: lineItems(lines),
    subtotal,
    shipping,
    total,
    currency: 'USD',
    created_at: new Date().toISOString(),
  }
  try {
    await saveOrder(order)
  } catch {
    return send(res, 502, { ok: false, error: 'We could not save your order. Please try again.' })
  }
  await forward({ type: 'order', ...order })
  // Everything the thank-you page needs to show a full receipt.
  return send(res, 200, {
    ok: true,
    order: { ref: order.ref, created_at: order.created_at, method, payment_status: order.payment_status, last4: method === 'cod' ? null : last4, items: order.items, subtotal, discount, coupon: coupon?.code || null, shipping, total, ship_to: { name: customer.name, phone: customer.phone, line1: customer.line1, city: customer.city, postal: customer.postal, state: customer.state, country: customer.country, area: customer.area }, email: customer.email },
  })
}

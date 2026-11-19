// POST /api/order — places an order that is paid outside a card processor:
// bank transfer, manual bKash "Send Money" (with transaction ID) or cash on delivery.
// Prices are re-calculated from the server catalog; the order is forwarded to
// CONTACT_WEBHOOK_URL so the team can verify payment and fulfil it.
import { guard, send, clean, EMAIL_RE, NAME_RE, forward, orderRef, usdToBdt } from './_lib.js'
import { priceCart } from '../src/data/catalog.js'

const METHODS = new Set(['bank', 'bkash', 'cod'])
const PHONE_RE = /^[+()\-.\s\d]{7,20}$/
const BD_MOBILE_RE = /^(?:\+?88)?01[3-9]\d{8}$/
const TRX_RE = /^[A-Z0-9]{8,12}$/

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 6, name: 'order' })
  if (!body) return
  if (clean(body.website, 100)) return send(res, 200, { ok: true, ref: orderRef() }) // honeypot

  const method = clean(body.method, 10)
  if (!METHODS.has(method)) return send(res, 422, { ok: false, error: 'Unsupported payment method.' })
  if (method === 'cod' && process.env.COD_ENABLED === 'false') return send(res, 422, { ok: false, error: 'Cash on delivery is not available.' })
  if (method === 'bkash' && !process.env.BKASH_MERCHANT_NUMBER) return send(res, 422, { ok: false, error: 'bKash is not available yet.' })

  const { lines, subtotal, shipping, total } = priceCart(body.items)
  if (!lines.length) return send(res, 422, { ok: false, error: 'Your bag is empty.' })

  const a = body.address && typeof body.address === 'object' ? body.address : {}
  const customer = {
    email: clean(body.email, 254),
    name: clean(a.name, 80),
    phone: clean(a.phone, 20),
    line1: clean(a.line1, 120),
    city: clean(a.city, 60),
    postal: clean(a.postal, 12),
    country: clean(a.country, 2).toUpperCase(),
  }
  const errors = {}
  if (!EMAIL_RE.test(customer.email)) errors.email = 'Please enter a valid email address.'
  if (!NAME_RE.test(customer.name)) errors.name = 'Please enter your full name.'
  if (!PHONE_RE.test(customer.phone)) errors.phone = 'Please enter a valid phone number.'
  if (customer.line1.length < 4) errors.line1 = 'Please enter your street address.'
  if (customer.city.length < 2) errors.city = 'Please enter your city.'
  if (!/^[A-Z]{2}$/.test(customer.country)) errors.country = 'Please choose your country.'

  let bkash = null
  if (method === 'bkash') {
    const sender = clean(body.bkashNumber, 16).replace(/[\s-]/g, '')
    const trxId = clean(body.trxId, 12).toUpperCase()
    if (!BD_MOBILE_RE.test(sender)) errors.bkashNumber = 'Enter the bKash number you paid from (01XXXXXXXXX).'
    if (!TRX_RE.test(trxId)) errors.trxId = 'Enter the transaction ID from your bKash SMS.'
    bkash = { sender, trxId, amountBdt: usdToBdt(total) }
  }
  if (Object.keys(errors).length) return send(res, 422, { ok: false, errors })

  const ref = orderRef()
  await forward({
    type: 'order',
    ref,
    method,
    status: method === 'cod' ? 'pay_on_delivery' : 'awaiting_payment_verification',
    customer,
    bkash,
    items: lines.map(({ product, qty }) => ({ id: product.id, name: product.name, qty, unit: product.price })),
    subtotal,
    shipping,
    total,
    currency: 'USD',
    at: new Date().toISOString(),
  })
  return send(res, 200, { ok: true, ref, total, amountBdt: bkash?.amountBdt })
}

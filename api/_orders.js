import { EMAIL_RE, NAME_RE } from './_lib.js'
import { isValidRegion, regionsFor } from '../src/data/regions.js'

// Order persistence via Supabase. Orders live in a private schema; the API can only reach
// three SECURITY DEFINER functions, each of which requires ORDERS_API_SECRET (server-only).

const url = () => (process.env.SUPABASE_URL || '').replace(/\/$/, '')
export const ordersConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY && process.env.ORDERS_API_SECRET)

async function rpc(name, args) {
  if (!ordersConfigured()) return null
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  const r = await fetch(`${url()}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify({ p_secret: process.env.ORDERS_API_SECRET, ...args }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`orders ${name} failed: ${r.status}`)
  return r.json()
}

/** Saves an order. Returns { ref, existing } (idempotent when provider_ref repeats). */
export const saveOrder = (order) => rpc('create_order', { p_order: order })

/** Updates status/payment; returns the full order row (or null if not found). */
export const updateOrder = (ref, { status = null, paymentStatus = null, providerRef = null, note = null } = {}) =>
  rpc('update_order', { p_ref: ref, p_status: status, p_payment_status: paymentStatus, p_provider_ref: providerRef, p_note: note })

/** Customer-facing lookup: requires order number + the email used at checkout. */
export const trackOrder = (ref, email) => rpc('track_order', { p_ref: ref, p_email: email })

/** Shapes priced cart lines for storage and emails. */
export const lineItems = (lines) =>
  lines.map(({ product, qty }) => ({ id: product.id, name: product.name, shade: product.shade || null, qty, unit: product.price, total: product.price * qty }))

const PHONE_RE = /^[+()\-.\s\d]{7,20}$/
// eslint-disable-next-line no-control-regex
const tidy = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max) : '')

/** Validates the checkout email + delivery address. Returns { customer, errors }. */
export function readCustomer(body) {
  const a = body.address && typeof body.address === 'object' ? body.address : {}
  const customer = {
    email: tidy(body.email, 254).toLowerCase(),
    name: tidy(a.name, 80),
    phone: tidy(a.phone, 20),
    line1: tidy(a.line1, 120),
    city: tidy(a.city, 60),
    postal: tidy(a.postal, 12),
    country: tidy(a.country, 2).toUpperCase(),
    state: tidy(a.state, 4).toUpperCase(),
  }
  if (!regionsFor(customer.country)) customer.state = ''
  const errors = {}
  if (!EMAIL_RE.test(customer.email)) errors.email = 'Please enter a valid email address.'
  if (!NAME_RE.test(customer.name)) errors.name = 'Please enter your full name.'
  if (!PHONE_RE.test(customer.phone)) errors.phone = 'Please enter a valid phone number.'
  if (customer.line1.length < 4) errors.line1 = 'Please enter your street address.'
  if (customer.city.length < 2) errors.city = 'Please enter your city.'
  if (!/^[A-Z]{2}$/.test(customer.country)) errors.country = 'Please choose your country.'
  else if (!isValidRegion(customer.country, customer.state)) errors.state = `Please choose your ${regionsFor(customer.country).label.toLowerCase()}.`
  return { customer, errors }
}

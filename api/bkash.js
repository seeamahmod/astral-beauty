// bKash Tokenized Checkout.
//   POST /api/bkash            -> creates a payment and returns the bKash payment page URL
//   GET  /api/bkash?paymentID= -> bKash's callback: executes the payment, then redirects the shopper
// Requires BKASH_APP_KEY, BKASH_APP_SECRET, BKASH_USERNAME, BKASH_PASSWORD
// (and BKASH_BASE_URL for production; defaults to the bKash sandbox).
import { guard, send, bkashConfigured, siteOrigin, orderRef, usdToBdt, forward } from './_lib.js'
import { priceCart } from '../src/data/catalog.js'
import { saveOrder, updateOrder, lineItems, readCustomer } from './_orders.js'
import { sendOrderEmail } from './_email.js'

const BASE = (process.env.BKASH_BASE_URL || 'https://tokenized.sandbox.bka.sh/v1.2.0-beta').replace(/\/$/, '')

async function grantToken() {
  const r = await fetch(`${BASE}/tokenized/checkout/token/grant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', username: process.env.BKASH_USERNAME, password: process.env.BKASH_PASSWORD },
    body: JSON.stringify({ app_key: process.env.BKASH_APP_KEY, app_secret: process.env.BKASH_APP_SECRET }),
    signal: AbortSignal.timeout(10000),
  })
  const data = await r.json()
  if (!data.id_token) throw new Error('bKash token failed')
  return data.id_token
}

const authHeaders = (token) => ({ 'Content-Type': 'application/json', Accept: 'application/json', Authorization: token, 'X-App-Key': process.env.BKASH_APP_KEY })

function redirect(res, url) {
  res.statusCode = 303
  res.setHeader('Location', url)
  res.setHeader('Cache-Control', 'no-store')
  res.end()
}

export default async function handler(req, res) {
  if (!bkashConfigured()) return send(res, 503, { ok: false, code: 'bkash_not_configured', error: 'bKash online checkout is not configured.' })

  if (req.method === 'GET') {
    const origin = siteOrigin(req)
    const url = new URL(req.url, 'http://x')
    const paymentID = String(url.searchParams.get('paymentID') || '').slice(0, 64)
    const status = url.searchParams.get('status')
    if (!origin) return send(res, 400, { ok: false })
    if (status !== 'success' || !/^[A-Za-z0-9-]+$/.test(paymentID)) return redirect(res, `${origin}/checkout?cancelled=1`)
    try {
      const token = await grantToken()
      const r = await fetch(`${BASE}/tokenized/checkout/execute`, { method: 'POST', headers: authHeaders(token), body: JSON.stringify({ paymentID }), signal: AbortSignal.timeout(15000) })
      const data = await r.json()
      if (data.transactionStatus !== 'Completed') return redirect(res, `${origin}/checkout?failed=bkash`)
      const ref = data.merchantInvoiceNumber
      let order = null
      try { order = await updateOrder(ref, { status: 'placed', paymentStatus: 'paid', note: `bKash trxID ${data.trxID}` }) } catch { /* order store unavailable */ }
      if (order) await sendOrderEmail(order, origin)
      await forward({ type: 'order', method: 'bkash-online', status: 'paid', ref, trxID: data.trxID, amountBdt: data.amount, at: new Date().toISOString() })
      return redirect(res, `${origin}/checkout/success?provider=bkash&ref=${encodeURIComponent(data.merchantInvoiceNumber || '')}`)
    } catch {
      return redirect(res, `${origin}/checkout?failed=bkash`)
    }
  }

  const body = await guard(req, res, { limit: 10, name: 'bkash' })
  if (!body) return
  const { lines, subtotal, shipping, total } = priceCart(body.items)
  if (!lines.length) return send(res, 422, { ok: false, error: 'Your bag is empty.' })
  const { customer, errors } = readCustomer(body)
  if (Object.keys(errors).length) return send(res, 422, { ok: false, errors })
  const origin = siteOrigin(req)
  if (!origin) return send(res, 400, { ok: false, error: 'Invalid request' })
  try {
    const token = await grantToken()
    const ref = orderRef()
    const r = await fetch(`${BASE}/tokenized/checkout/create`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({
        mode: '0011',
        payerReference: ref,
        callbackURL: `${origin}/api/bkash`,
        amount: usdToBdt(total),
        currency: 'BDT',
        intent: 'sale',
        merchantInvoiceNumber: ref,
      }),
      signal: AbortSignal.timeout(15000),
    })
    const data = await r.json()
    if (!data.bkashURL || !/^https:\/\/([a-z0-9-]+\.)*(bka\.sh|bkash\.com)\//i.test(data.bkashURL)) throw new Error('create failed')
    await saveOrder({
      ref, email: customer.email, customer, method: 'bkash', status: 'pending_payment', payment_status: 'pending',
      provider_ref: `bkash:${data.paymentID}`, items: lineItems(lines), subtotal, shipping, total, currency: 'USD',
    })
    return send(res, 200, { ok: true, url: data.bkashURL, ref })
  } catch {
    return send(res, 502, { ok: false, error: 'We could not start the bKash payment. Please try again.' })
  }
}

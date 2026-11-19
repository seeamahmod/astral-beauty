// Shared hardening helpers for the /api functions (files prefixed with _ are not routes).

export const MAX_BODY_BYTES = 8 * 1024
const WINDOW_MS = 10 * 60 * 1000
const buckets = new Map() // best-effort, per warm instance

export function clean(value, max) {
  if (typeof value !== 'string') return ''
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max)
}

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i
export const NAME_RE = /^[\p{L}\p{M}' .-]{1,80}$/u

export function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
}

export function rateLimited(key, max) {
  const now = Date.now()
  const entry = buckets.get(key)
  if (!entry || now - entry.start > WINDOW_MS) {
    buckets.set(key, { start: now, count: 1 })
    return false
  }
  entry.count += 1
  return entry.count > max
}

export function sameOrigin(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const origin = req.headers.origin
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('too large'), { status: 413 })
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
}

export function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.end(JSON.stringify(body))
}

/** Common guard: POST + JSON + size + same-origin + rate limit. Returns the parsed body, or null after responding. */
export async function guard(req, res, { limit = 5, name = 'api' } = {}) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    send(res, 405, { ok: false, error: 'Method not allowed' })
    return null
  }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    send(res, 415, { ok: false, error: 'Unsupported media type' })
    return null
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    send(res, 413, { ok: false, error: 'Payload too large' })
    return null
  }
  if (!sameOrigin(req)) {
    send(res, 403, { ok: false, error: 'Forbidden' })
    return null
  }
  if (rateLimited(`${name}:${clientIp(req)}`, limit)) {
    res.setHeader('Retry-After', '600')
    send(res, 429, { ok: false, error: 'Too many requests. Please try again later.' })
    return null
  }
  try {
    const body = await readJson(req)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('bad body')
    return body
  } catch (err) {
    send(res, err.status || 400, { ok: false, error: 'Invalid request' })
    return null
  }
}

/** Optionally relays a validated submission to CONTACT_WEBHOOK_URL. Never throws. */
export async function forward(payload) {
  const url = process.env.CONTACT_WEBHOOK_URL
  if (!url || !url.startsWith('https://')) return
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    // Delivery failures are swallowed so the visitor still gets a clean response.
  }
}

/** Public origin for redirects: SITE_URL when valid, otherwise the validated request host. */
export function siteOrigin(req) {
  const configured = (process.env.SITE_URL || '').replace(/\/$/, '')
  if (/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(configured)) return configured
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return null
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  return `${local ? 'http' : 'https'}://${host}`
}

/** Unguessable, human-friendly order reference, e.g. AST-7K3QF9XM. */
export function orderRef() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return 'AST-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

export const bkashConfigured = () =>
  ['BKASH_APP_KEY', 'BKASH_APP_SECRET', 'BKASH_USERNAME', 'BKASH_PASSWORD'].every((k) => process.env[k])

export const usdToBdt = (cents) => {
  const rate = Number(process.env.BKASH_USD_RATE) || 122
  return ((cents / 100) * rate).toFixed(2)
}

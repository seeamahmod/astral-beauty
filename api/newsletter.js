// POST /api/newsletter — newsletter sign-up.
import { guard, send, clean, EMAIL_RE, forward } from './_lib.js'

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 5, name: 'newsletter' })
  if (!body) return
  if (clean(body.website, 100)) return send(res, 200, { ok: true }) // honeypot
  const email = clean(body.email, 254)
  if (!EMAIL_RE.test(email)) {
    return send(res, 422, { ok: false, errors: { email: 'Please enter a valid email address.' } })
  }
  await forward({ type: 'newsletter', email, at: new Date().toISOString() })
  return send(res, 200, { ok: true })
}

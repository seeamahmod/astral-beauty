// POST /api/contact — validated contact form intake.
import { guard, send, clean, EMAIL_RE, NAME_RE, forward } from './_lib.js'

const TOPICS = new Set(['order', 'product', 'wholesale', 'press', 'other'])

export default async function handler(req, res) {
  const body = await guard(req, res, { limit: 5, name: 'contact' })
  if (!body) return
  if (clean(body.company, 100)) return send(res, 200, { ok: true }) // honeypot: bots get a fake success

  const name = clean(body.name, 80)
  const email = clean(body.email, 254)
  const topic = clean(body.topic, 20)
  const message = clean(body.message, 2000)
  const errors = {}
  if (!NAME_RE.test(name)) errors.name = 'Please enter your name.'
  if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.'
  if (!TOPICS.has(topic)) errors.topic = 'Please choose a topic.'
  if (message.length < 10) errors.message = 'Please write at least 10 characters.'
  if (Object.keys(errors).length) return send(res, 422, { ok: false, errors })

  await forward({ type: 'contact', name, email, topic, message, at: new Date().toISOString() })
  return send(res, 200, { ok: true })
}

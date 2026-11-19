import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { postJson, useDocumentTitle, EMAIL_RE } from '../lib/utils.js'
import { SplitHero } from '../components/PageHero.jsx'
import { EASE, Reveal } from '../components/motion.jsx'
import { CircleCheckOutline24, ClockOutline24, EnvelopeOutline24, LocationOutline24, PhoneOutline24 } from '../components/icons'
import contactImg from '../assets/inner/contact.webp'

const TOPICS = [
  ['order', 'An existing order'],
  ['product', 'Product advice'],
  ['wholesale', 'Wholesale & stockists'],
  ['press', 'Press & partnerships'],
  ['other', 'Something else'],
]

const empty = { name: '', email: '', topic: '', message: '', company: '' }

export default function Contact() {
  useDocumentTitle('Contact Us')
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverError, setServerError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Please enter your name.'
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Please enter a valid email address.'
    if (!form.topic) e.topic = 'Please choose a topic.'
    if (form.message.trim().length < 10) e.message = 'Please write at least 10 characters.'
    return e
  }

  async function onSubmit(ev) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    setServerError('')
    if (Object.keys(e).length) return
    setStatus('loading')
    const res = await postJson('/api/contact', { ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim() })
    if (res.ok) {
      setStatus('success')
      setForm(empty)
    } else {
      setStatus('idle')
      if (res.data?.errors) setErrors(res.data.errors)
      setServerError(res.data?.error || (res.status === 404 ? 'The message service is unavailable in local preview. It works on the live site.' : 'Something went wrong. Please try again.'))
    }
  }

  return (
    <>
      <SplitHero
        image={contactImg}
        alt="Woman in golden-hour light touching her hair"
        eyebrow="Contact Us"
        title="We’d Love To Hear From You"
        text="Questions about an order, a shade or a skincare routine? Our beauty advisors reply within one business day."
        crumbs={[['Contact']]}
      />
      <section className="bg-white section-y">
        <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="flex flex-col gap-4">
            {[
              [PhoneOutline24, 'Call us', '(503) 338-2573', 'tel:+15033382573'],
              [EnvelopeOutline24, 'Email us', 'hello@astrabeauty.com', 'mailto:hello@astrabeauty.com'],
              [LocationOutline24, 'Visit our flagship', '214 Mercer Street, New York, NY 10012', 'https://maps.google.com/?q=214+Mercer+Street+New+York'],
              [ClockOutline24, 'Opening hours', 'Mon–Sat 10:00–19:00 · Sun 11:00–17:00'],
            ].map(([Icon, label, value, href], i) => (
              <Reveal key={label} delay={i * 0.08} className="flex gap-4 bg-surface-50 p-6">
                <Icon className="size-7 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="t-caption text-text-muted">{label}</p>
                  {href ? (
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="mt-2 block t-title-product leading-snug link-underline w-fit">{value}</a>
                  ) : (
                    <p className="mt-2 t-title-product leading-snug">{value}</p>
                  )}
                </div>
              </Reveal>
            ))}
            <Reveal as="p" className="mt-2 t-body-md text-text-muted">
              Looking for quick answers? Visit our <Link to="/faq" className="underline underline-offset-4">FAQ</Link>.
            </Reveal>
          </div>

          <Reveal className="relative bg-surface-50 p-6 md:p-10">
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex min-h-[420px] flex-col items-center justify-center gap-6 text-center" role="status">
                  <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
                    <CircleCheckOutline24 className="size-16" strokeWidth={1.2} />
                  </motion.span>
                  <p className="t-headline-sm">Message sent</p>
                  <p className="max-w-sm t-body-md text-text-muted">Thank you for reaching out. A member of our team will reply within one business day.</p>
                  <button type="button" className="btn-soft" onClick={() => setStatus('idle')}>Send Another</button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 sm:grid-cols-2">
                  <p className="t-headline-sm sm:col-span-2">Send us a message</p>
                  <Field id="c-name" label="Full name" error={errors.name}>
                    <input id="c-name" className="field" autoComplete="name" maxLength={80} value={form.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby="c-name-err" />
                  </Field>
                  <Field id="c-email" label="Email address" error={errors.email}>
                    <input id="c-email" type="email" inputMode="email" className="field" autoComplete="email" maxLength={254} value={form.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby="c-email-err" />
                  </Field>
                  <Field id="c-topic" label="Topic" error={errors.topic} wide>
                    <select id="c-topic" className="field cursor-pointer" value={form.topic} onChange={set('topic')} aria-invalid={!!errors.topic} aria-describedby="c-topic-err">
                      <option value="">Choose a topic…</option>
                      {TOPICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </Field>
                  <Field id="c-message" label="Message" error={errors.message} wide>
                    <textarea id="c-message" rows={6} maxLength={2000} className="field h-auto py-4" value={form.message} onChange={set('message')} aria-invalid={!!errors.message} aria-describedby="c-message-err" />
                  </Field>
                  <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.company} onChange={set('company')} />
                  <div className="flex flex-col gap-3 sm:col-span-2">
                    <button type="submit" className="btn-dark w-full sm:w-fit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending…' : 'Send Message'}</button>
                    {serverError && <p className="field-error" role="alert">{serverError}</p>}
                    <p className="text-[14px] text-text-muted">We only use your details to reply to you. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>
    </>
  )
}

export function Field({ id, label, error, wide, children }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
      <p id={`${id}-err`} className="field-error min-h-0" role={error ? 'alert' : undefined}>{error}</p>
    </div>
  )
}

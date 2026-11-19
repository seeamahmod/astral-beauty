import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { postJson, useDocumentTitle, EMAIL_RE } from '../lib/utils.js'
import { formatPrice, shippingText } from '../data/catalog.js'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { EASE, SplitWords } from '../components/motion.jsx'
import { Field } from './Contact.jsx'
import { METHODS } from './Checkout.jsx'
import { regionName } from '../data/regions.js'
import { BoxRibbonOutline24, CheckOutline24, CircleInfoOutline24, TruckOutline24, MagnifierOutline24 } from '../components/icons'

const STEPS = [
  ['placed', 'Order placed'],
  ['confirmed', 'Payment confirmed'],
  ['processing', 'Being prepared'],
  ['shipped', 'Shipped'],
  ['delivered', 'Delivered'],
]
const PAYMENT = { paid: 'Paid', pending: 'Awaiting payment', awaiting_verification: 'Verifying payment', pay_on_delivery: 'Pay on delivery', failed: 'Payment failed', refunded: 'Refunded' }
const METHOD = Object.fromEntries(METHODS.map((m) => [m.id, m.title]))

const fmt = (iso) => new Date(iso).toLocaleString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

function stepIndex(order) {
  if (order.status === 'cancelled') return -1
  if (order.status === 'pending_payment') return -0.5
  const i = STEPS.findIndex(([s]) => s === order.status)
  // A paid "placed" order has effectively passed the payment step.
  if (order.status === 'placed' && order.payment_status === 'paid') return 1
  return Math.max(0, i)
}

export default function Track() {
  useDocumentTitle('Track Your Order')
  const [params] = useSearchParams()
  const [ref, setRef] = useState(params.get('ref') || '')
  const [email, setEmail] = useState(params.get('email') || '')
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ status: 'idle', order: null, message: '' })

  async function lookup(e) {
    e?.preventDefault()
    const r = ref.trim().toUpperCase().replace(/\s+/g, '')
    const err = {}
    if (!/^AST-[A-Z0-9]{8}$/.test(r)) err.ref = 'Order numbers look like AST-7K3QF9XM.'
    if (!EMAIL_RE.test(email.trim())) err.email = 'Please enter the email you used at checkout.'
    setErrors(err)
    if (Object.keys(err).length) return
    setState({ status: 'loading', order: null, message: '' })
    const res = await postJson('/api/track', { ref: r, email: email.trim() })
    if (res.ok) setState({ status: 'found', order: res.data.order, message: '' })
    else {
      if (res.data?.errors) setErrors(res.data.errors)
      setState({ status: 'error', order: null, message: res.data?.error || (res.status === 404 ? 'We couldn’t find an order with that number and email.' : 'Something went wrong. Please try again.') })
    }
  }

  useEffect(() => {
    if (params.get('ref') && params.get('email')) lookup()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const order = state.order
  const idx = order ? stepIndex(order) : 0

  return (
    <section className="min-h-[70vh] bg-surface-50 pt-10 pb-16 md:pt-14 md:pb-24">
      <div className="container-site">
        <Breadcrumbs items={[['Track order']]} />
        <SplitWords as="h1" inView={false} text="Track Your Order" className="mt-6 t-display-md" />
        <p className="mt-4 max-w-xl t-body-lg text-text-muted">Enter the order number from your receipt and the email address you used at checkout.</p>

        <form onSubmit={lookup} noValidate className="mt-10 grid gap-4 bg-white p-6 md:grid-cols-[1fr_1fr_auto] md:items-start md:p-8">
          <Field id="tr-ref" label="Order number" error={errors.ref}>
            <input id="tr-ref" className="field border-brand-200 uppercase" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="AST-7K3QF9XM" maxLength={14} autoComplete="off" aria-invalid={!!errors.ref} aria-describedby="tr-ref-err" />
          </Field>
          <Field id="tr-email" label="Email address" error={errors.email}>
            <input id="tr-email" type="email" inputMode="email" className="field border-brand-200" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" maxLength={254} autoComplete="email" aria-invalid={!!errors.email} aria-describedby="tr-email-err" />
          </Field>
          <button type="submit" className="btn-dark md:mt-[30px]" disabled={state.status === 'loading'}>
            <MagnifierOutline24 className="size-5" strokeWidth={1.5} /> {state.status === 'loading' ? 'Finding…' : 'Track order'}
          </button>
        </form>

        <AnimatePresence mode="wait">
          {state.status === 'error' && (
            <motion.p key="err" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-6 flex gap-2 bg-brand-100 p-4 text-[15px]">
              <CircleInfoOutline24 className="size-5 shrink-0" strokeWidth={1.5} /> {state.message}
            </motion.p>
          )}

          {order && (
            <motion.div key={order.ref} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }} className="mt-10 grid gap-6 lg:grid-cols-[1fr_400px]">
              <div className="bg-white p-6 md:p-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="t-caption text-text-muted">Order number</p>
                    <p className="mt-2 t-headline-sm tabular-nums">{order.ref}</p>
                  </div>
                  <p className="text-[15px] text-text-muted">Placed {fmt(order.created_at)}</p>
                </div>

                {order.status === 'cancelled' ? (
                  <p className="mt-8 bg-brand-100 p-4 t-body-md">This order was cancelled. If you have questions, please <Link to="/contact" className="underline">contact us</Link>.</p>
                ) : order.status === 'pending_payment' ? (
                  <p className="mt-8 bg-brand-100 p-4 t-body-md">We haven’t received payment for this order yet. If you completed payment, it may take a few minutes to update.</p>
                ) : (
                  <ol className="mt-10 grid gap-6 md:grid-cols-5 md:gap-2">
                    {STEPS.map(([key, label], i) => {
                      const done = i <= idx
                      const at = order.history?.find((h) => h.status === key)?.at
                      return (
                        <li key={key} className="relative flex gap-4 md:flex-col md:gap-3">
                          {i < STEPS.length - 1 && (
                            <span className="absolute top-10 left-5 h-[calc(100%-16px)] w-px bg-brand-200 md:top-5 md:left-10 md:h-px md:w-[calc(100%-32px)]">
                              <motion.span className="absolute inset-0 origin-top bg-brand-900 md:origin-left" initial={{ scale: 0 }} animate={{ scale: i < idx ? 1 : 0 }} transition={{ duration: 0.6, delay: 0.3 + i * 0.15, ease: EASE }} />
                            </span>
                          )}
                          <motion.span
                            className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border ${done ? 'border-brand-900 bg-brand-900 text-white' : 'border-brand-200 bg-white text-brand-300'}`}
                            initial={{ scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.2 + i * 0.15 }}
                          >
                            {i === 3 ? <TruckOutline24 className="size-5" strokeWidth={1.5} /> : i === 4 ? <BoxRibbonOutline24 className="size-5" strokeWidth={1.5} /> : <CheckOutline24 className="size-5" strokeWidth={1.5} />}
                          </motion.span>
                          <span>
                            <span className={`block text-[16px] font-medium ${done ? 'text-brand-900' : 'text-text-muted'}`}>{label}</span>
                            {at && done && <span className="mt-1 block text-[13px] text-text-muted">{fmt(at)}</span>}
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                )}

                {order.tracking_number && (
                  <p className="mt-8 flex items-center gap-2 bg-surface-50 p-4 t-body-md"><TruckOutline24 className="size-5" strokeWidth={1.5} /> Courier tracking number: <strong className="tabular-nums">{order.tracking_number}</strong></p>
                )}

                <dl className="mt-10 grid gap-6 border-t border-brand-100 pt-8 text-[15px] sm:grid-cols-3">
                  <div><dt className="text-text-muted">Payment</dt><dd className="mt-1 font-medium">{METHOD[order.method] || order.method}<br /><span className="font-normal text-text-muted">{PAYMENT[order.payment_status]}</span></dd></div>
                  <div><dt className="text-text-muted">Ship to</dt><dd className="mt-1 font-medium">{[order.ship_to?.name, order.ship_to?.city, regionName(order.ship_to?.country, order.ship_to?.state), order.ship_to?.country].filter(Boolean).join(', ') || '—'}</dd></div>
                  <div><dt className="text-text-muted">Total</dt><dd className="mt-1 font-medium">{formatPrice(order.total)}</dd></div>
                </dl>
              </div>

              <aside className="h-fit bg-white p-6 md:p-8">
                <p className="t-title-card">Items</p>
                <ul className="mt-6 flex flex-col gap-4">
                  {order.items.map((it) => (
                    <li key={it.id} className="flex justify-between gap-4 text-[15px]">
                      <span><Link to={`/product/${it.id}`} className="font-medium">{it.name}</Link><br /><span className="text-text-muted">Qty {it.qty}</span></span>
                      <span>{formatPrice(it.total)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-6 flex flex-col gap-2 border-t border-brand-100 pt-4 text-[15px]">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
                  {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount{order.coupon ? ` (${order.coupon})` : ''}</dt><dd>−{formatPrice(order.discount)}</dd></div>}
                  <div className="flex justify-between text-text-muted"><dt>Shipping</dt><dd>{shippingText(order.shipping, order.ship_to?.country)}</dd></div>
                  <div className="mt-2 flex justify-between text-[18px] font-medium"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
                </dl>
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

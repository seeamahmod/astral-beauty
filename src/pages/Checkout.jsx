import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { getProduct } from '../data/products.js'
import { formatPrice, priceCart } from '../data/catalog.js'
import { postJson, useDocumentTitle, EMAIL_RE } from '../lib/utils.js'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { EASE, SplitWords } from '../components/motion.jsx'
import { OrderSummary } from './Cart.jsx'
import {
  AmericanExpressColored32, AppleColored32, BankAccountColored32, DiscoverColored32, GooglePayColored32, LockOutline24,
  MastercardColored32, MoneyBillOutline24, PaypalColored32, VisaColored32, CreditCardOutline24, ShieldLockOutline24,
  CircleInfoOutline24, BankingMobileOutline24,
} from '../components/icons'

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID || 'test'

let paypalPromise
function loadPayPal() {
  if (window.paypal) return Promise.resolve(window.paypal)
  if (paypalPromise) return paypalPromise
  paypalPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    const params = new URLSearchParams({ 'client-id': PAYPAL_CLIENT_ID, currency: 'USD', intent: 'capture', components: 'buttons' })
    s.src = `https://www.paypal.com/sdk/js?${params}`
    s.async = true
    s.onload = () => (window.paypal ? resolve(window.paypal) : reject(new Error('PayPal unavailable')))
    s.onerror = () => { paypalPromise = undefined; reject(new Error('PayPal failed to load')) }
    document.head.appendChild(s)
  })
  return paypalPromise
}

function saveReceipt(receipt) {
  try { sessionStorage.setItem('astra:receipt', JSON.stringify(receipt)) } catch { /* ignore */ }
}

function BkashMark({ className = '' }) {
  return (
    <span className={`inline-flex h-7 items-center rounded-[4px] bg-[#e2136e] px-2 text-[13px] font-semibold tracking-tight text-white ${className}`} aria-hidden="true">
      bKash
    </span>
  )
}

const METHODS = [
  { id: 'card', title: 'Credit / debit card', sub: 'Visa, Mastercard, Amex, Discover', via: 'stripe', icons: [VisaColored32, MastercardColored32, AmericanExpressColored32, DiscoverColored32] },
  { id: 'googlepay', title: 'Google Pay', sub: 'Fast checkout on Android & Chrome', via: 'stripe', icons: [GooglePayColored32] },
  { id: 'applepay', title: 'Apple Pay', sub: 'Pay with Face ID or Touch ID', via: 'stripe', icons: [AppleColored32] },
  { id: 'paypal', title: 'PayPal', sub: 'PayPal balance, Pay Later or card', via: 'paypal', icons: [PaypalColored32] },
  { id: 'bkash', title: 'bKash', sub: 'Pay in BDT from your bKash wallet', via: 'bkash', badge: <BkashMark /> },
  { id: 'bank', title: 'Bank transfer', sub: 'Direct transfer to our bank account', via: 'order', icons: [BankAccountColored32] },
  { id: 'cod', title: 'Cash on delivery', sub: 'Pay in cash when your order arrives', via: 'order', lineIcon: MoneyBillOutline24 },
]

const COUNTRIES = [
  ['BD', 'Bangladesh'], ['US', 'United States'], ['GB', 'United Kingdom'], ['CA', 'Canada'], ['AU', 'Australia'], ['IN', 'India'],
  ['AE', 'United Arab Emirates'], ['SA', 'Saudi Arabia'], ['SG', 'Singapore'], ['MY', 'Malaysia'], ['DE', 'Germany'], ['FR', 'France'],
  ['IT', 'Italy'], ['ES', 'Spain'], ['NL', 'Netherlands'], ['SE', 'Sweden'], ['IE', 'Ireland'], ['JP', 'Japan'], ['NZ', 'New Zealand'],
]
const PHONE_RE = /^[+()\-.\s\d]{7,20}$/
const BD_MOBILE_RE = /^(?:\+?88)?01[3-9]\d{8}$/
const emptyAddress = { name: '', phone: '', line1: '', city: '', postal: '', country: 'BD' }

export default function Checkout() {
  useDocumentTitle('Secure Checkout')
  const { cart, totals, clearCart } = useShop()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [config, setConfig] = useState(null)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [method, setMethod] = useState('card')
  const [address, setAddress] = useState(emptyAddress)
  const [errors, setErrors] = useState({})
  const [bkashForm, setBkashForm] = useState({ bkashNumber: '', trxId: '' })
  const [website, setWebsite] = useState('')
  const initial = params.get('cancelled') ? 'Payment was cancelled — your bag is still here.' : params.get('failed') ? 'The payment didn’t go through. Please try again or choose another method.' : ''
  const [status, setStatus] = useState({ state: 'idle', message: initial })

  useEffect(() => {
    let alive = true
    fetch('/api/payment-config', { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((c) => alive && setConfig(c || { stripe: false, bkash: false, bank: null, cod: false, offline: true }))
    return () => { alive = false }
  }, [])

  // A method is unavailable only once we know the store config says so.
  const isAvailable = (m) => !config || (m.via === 'stripe' ? !!config.stripe : m.via === 'bkash' ? !!config.bkash : m.id === 'cod' ? config.cod !== false : true)
  useEffect(() => {
    if (!config) return
    const cur = METHODS.find((m) => m.id === method)
    if (cur && !isAvailable(cur)) {
      const first = METHODS.find(isAvailable)
      if (first) setMethod(first.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config])

  // After a failed check, bring the first field that needs attention into view.
  const focusFirstError = () => requestAnimationFrame(() => {
    const el = document.querySelector('[aria-invalid="true"]')
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }) }
  })

  if (cart.length === 0) {
    return (
      <section className="min-h-[70vh] bg-white py-16 md:py-24">
        <div className="container-site flex flex-col items-start gap-6">
          <Breadcrumbs items={[['Checkout']]} />
          <h1 className="t-display-md">Checkout</h1>
          <p className="t-body-lg text-text-muted">Your bag is empty, so there’s nothing to pay for yet.</p>
          <Link to="/shop" className="btn-dark">Shop the collection</Link>
        </div>
      </section>
    )
  }

  const current = METHODS.find((m) => m.id === method)
  const emailValid = EMAIL_RE.test(email.trim())
  const bkashOnline = method === 'bkash' && config?.bkash === 'api'
  const needsAddress = current.via === 'order' || (method === 'bkash' && Boolean(config?.bkash))
  const bdt = config ? ((totals.total / 100) * (config.bkashRate || 122)).toFixed(2) : null

  const checkEmail = () => {
    if (!emailValid) { setEmailError('Please enter a valid email for your receipt.'); return false }
    setEmailError('')
    return true
  }

  function validateAddress() {
    const e = {}
    if (!address.name.trim()) e.name = 'Please enter your full name.'
    if (!PHONE_RE.test(address.phone.trim())) e.phone = 'Please enter a valid phone number.'
    if (address.line1.trim().length < 4) e.line1 = 'Please enter your street address.'
    if (address.city.trim().length < 2) e.city = 'Please enter your city.'
    if (!address.country) e.country = 'Please choose your country.'
    if (method === 'bkash' && !bkashOnline) {
      if (!BD_MOBILE_RE.test(bkashForm.bkashNumber.replace(/[\s-]/g, ''))) e.bkashNumber = 'Enter the bKash number you paid from (01XXXXXXXXX).'
      if (!/^[A-Za-z0-9]{8,12}$/.test(bkashForm.trxId.trim())) e.trxId = 'Enter the transaction ID from your bKash SMS.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const unavailable = (msg) => setStatus({ state: 'error', message: msg })

  async function payWithStripe() {
    if (!checkEmail()) return focusFirstError()
    setStatus({ state: 'loading', message: '' })
    const res = await postJson('/api/checkout', { email: email.trim(), items: cart, method })
    if (res.ok && typeof res.data.url === 'string' && res.data.url.startsWith('https://checkout.stripe.com/')) {
      saveReceipt({ provider: current.title, ref: res.data.ref, email: email.trim(), total: totals.total, items: cart })
      window.location.assign(res.data.url)
      return
    }
    if (res.data?.code === 'stripe_not_configured' || res.status === 404) {
      return unavailable(`${current.title} via Stripe isn’t switched on for this store yet. Please choose PayPal, bKash, bank transfer or cash on delivery.`)
    }
    unavailable(res.data?.error || 'We could not start the payment. Please try again.')
  }

  async function payWithBkashOnline() {
    const okEmail = checkEmail()
    const okAddr = validateAddress()
    if (!okEmail || !okAddr) return focusFirstError()
    setStatus({ state: 'loading', message: '' })
    const res = await postJson('/api/bkash', { email: email.trim(), items: cart, address: { ...address, name: address.name.trim(), phone: address.phone.trim(), line1: address.line1.trim(), city: address.city.trim(), postal: address.postal.trim() } })
    if (res.ok && typeof res.data.url === 'string' && /^https:\/\/([a-z0-9-]+\.)*(bka\.sh|bkash\.com)\//i.test(res.data.url)) {
      saveReceipt({ provider: 'bKash', ref: res.data.ref, email: email.trim(), total: totals.total, items: cart })
      window.location.assign(res.data.url)
      return
    }
    if (res.data?.errors) { setErrors(res.data.errors); focusFirstError() }
    unavailable(res.data?.error || 'Please check the highlighted fields.')
  }

  async function placeOrder() {
    const okEmail = checkEmail()
    const okAddr = validateAddress()
    if (!okEmail || !okAddr) return focusFirstError()
    setStatus({ state: 'loading', message: '' })
    const res = await postJson('/api/order', {
      method, email: email.trim(), items: cart, website,
      address: { ...address, name: address.name.trim(), phone: address.phone.trim(), line1: address.line1.trim(), city: address.city.trim(), postal: address.postal.trim() },
      ...(method === 'bkash' ? { bkashNumber: bkashForm.bkashNumber.trim(), trxId: bkashForm.trxId.trim() } : {}),
    })
    if (res.ok) {
      saveReceipt({ provider: current.title, method, ref: res.data.ref, email: email.trim(), total: totals.total, bank: config?.bank || null })
      clearCart()
      navigate(`/checkout/success?provider=${method}`)
      return
    }
    if (res.data?.errors) { setErrors(res.data.errors); focusFirstError() }
    unavailable(res.status === 404 ? 'Ordering is only available on the live site.' : res.data?.error || 'Please check the highlighted fields.')
  }

  const setAddr = (k) => (e) => setAddress((a) => ({ ...a, [k]: e.target.value }))
  const loading = status.state === 'loading'

  const summaryItems = (
    <ul className="flex max-h-72 flex-col gap-4 overflow-y-auto">
      {cart.map(({ id, qty }) => {
        const p = getProduct(id)
        return (
          <li key={id} className="flex items-center gap-4">
            <span className="relative h-16 w-14 shrink-0 bg-white">
              <img src={p.image} alt="" className="h-full w-full object-cover" />
              <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-brand-900 text-[11px] text-white">{qty}</span>
            </span>
            <span className="flex-1 text-[15px] leading-tight">{p.name}</span>
            <span className="text-[15px]">{formatPrice(p.price * qty)}</span>
          </li>
        )
      })}
    </ul>
  )

  return (
    <section className="bg-white pt-10 pb-16 md:pt-14 md:pb-24">
      <div className="container-site">
        <Breadcrumbs items={[['Your bag', '/cart'], ['Checkout']]} />
        <CheckoutSteps current={2} />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <SplitWords as="h1" inView={false} text="Secure Checkout" className="t-display-md" />
          <p className="flex items-center gap-2 text-[15px] text-text-muted"><LockOutline24 className="size-5" strokeWidth={1.5} /> 256-bit TLS encryption</p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px]">
          <div className="flex flex-col gap-10">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-4 t-title-card">1. Contact</legend>
              <label htmlFor="co-email" className="field-label">Email for your receipt</label>
              <input
                id="co-email" type="email" inputMode="email" autoComplete="email" maxLength={254}
                value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => email && checkEmail()}
                aria-invalid={!!emailError} aria-describedby="co-email-err" className="field border-brand-200" placeholder="you@example.com"
              />
              <p id="co-email-err" className="field-error" role={emailError ? 'alert' : undefined}>{emailError}</p>
            </fieldset>

            <fieldset>
              <legend className="mb-4 t-title-card">2. Payment Method</legend>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                {METHODS.map((m) => (
                  <MethodTile key={m.id} m={m} active={method === m.id} disabled={!isAvailable(m)} onClick={() => { setMethod(m.id); setStatus({ state: 'idle', message: '' }); setErrors({}) }} />
                ))}
              </div>

              <AnimatePresence>
                {status.message && (
                  <motion.p key={status.message} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-5 flex gap-2 bg-brand-100 p-4 text-[15px] text-brand-900">
                    <CircleInfoOutline24 className="size-5 shrink-0" strokeWidth={1.5} /> {status.message}
                  </motion.p>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div key={method} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4, ease: EASE }} className="mt-6 flex flex-col gap-5 bg-surface-50 p-5 sm:p-6">
                  {current.via === 'stripe' && (
                    <>
                      <p className="flex items-start gap-3 t-body-md text-text-muted">
                        <CreditCardOutline24 className="mt-0.5 size-6 shrink-0 text-brand-900" strokeWidth={1.5} />
                        {method === 'card' && 'You’ll enter your card on Stripe’s secure, PCI-DSS Level 1 page. Your card details never touch our servers.'}
                        {method === 'googlepay' && 'Stripe’s secure page will show the Google Pay button on supported Android devices and Chrome.'}
                        {method === 'applepay' && 'Stripe’s secure page will show the Apple Pay button on Safari, iPhone, iPad and Mac.'}
                      </p>
                      {config && !config.stripe && <Notice>Stripe isn’t connected on this store yet, so this option can’t take payments right now.</Notice>}
                      <button type="button" className="btn-dark w-full" onClick={payWithStripe} disabled={loading}>
                        {loading ? 'Connecting to Stripe…' : `Pay ${formatPrice(totals.total)} with ${current.title.replace('Credit / debit card', 'Card')}`}
                      </button>
                    </>
                  )}

                  {method === 'paypal' && <PayPalButtons email={email} onBeforePay={checkEmail} emailValid={emailValid} />}

                  {method === 'bkash' && config?.bkash === 'api' && (
                    <>
                      <p className="t-body-md text-text-muted">You’ll be taken to bKash to approve <strong className="text-brand-900">৳{bdt}</strong> with your bKash PIN and OTP.</p>
                    </>
                  )}
                  {method === 'bkash' && config?.bkash === 'manual' && (
                    <ol className="flex list-decimal flex-col gap-1 pl-5 t-body-md text-brand-900">
                      <li>Open the bKash app and choose <strong>Send Money</strong>.</li>
                      <li>Send <strong>৳{bdt}</strong> to <strong className="tabular-nums">{config.bkashNumber}</strong>.</li>
                      <li>Enter your bKash number and the transaction ID below, then place your order.</li>
                    </ol>
                  )}
                  {method === 'bkash' && config && !config.bkash && <Notice>bKash isn’t connected on this store yet. Please choose another method for now.</Notice>}

                  {method === 'bank' && (
                    config?.bank ? (
                      <dl className="grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
                        {[['Bank', config.bank.bankName], ['Account name', config.bank.accountName], ['Account number', config.bank.accountNumber], ['Branch', config.bank.branch], ['SWIFT', config.bank.swift], ['Routing', config.bank.routing]]
                          .filter(([, v]) => v).map(([k, v]) => (<div key={k}><dt className="text-text-muted">{k}</dt><dd className="font-medium break-all">{v}</dd></div>))}
                      </dl>
                    ) : (
                      <p className="flex items-start gap-3 t-body-md text-text-muted"><BankingMobileOutline24 className="mt-0.5 size-6 shrink-0 text-brand-900" strokeWidth={1.5} /> Place your order and we’ll email our bank details with your order reference. We ship as soon as the transfer arrives.</p>
                    )
                  )}
                  {method === 'cod' && (
                    <p className="flex items-start gap-3 t-body-md text-text-muted"><MoneyBillOutline24 className="mt-0.5 size-6 shrink-0 text-brand-900" strokeWidth={1.5} /> Pay {formatPrice(totals.total)} in cash to the courier when your order arrives. Please keep the exact amount ready.</p>
                  )}

                  {needsAddress && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <p className="t-title-product sm:col-span-2">Delivery details</p>
                      {method === 'bkash' && !bkashOnline && (
                        <>
                          <Input id="bk-num" label="Your bKash number" error={errors.bkashNumber} value={bkashForm.bkashNumber} onChange={(e) => setBkashForm((f) => ({ ...f, bkashNumber: e.target.value }))} inputMode="tel" maxLength={16} placeholder="01XXXXXXXXX" />
                          <Input id="bk-trx" label="Transaction ID" error={errors.trxId} value={bkashForm.trxId} onChange={(e) => setBkashForm((f) => ({ ...f, trxId: e.target.value.toUpperCase() }))} maxLength={12} placeholder="e.g. 9BG4R7KQ2D" autoComplete="off" />
                        </>
                      )}
                      <Input id="ad-name" label="Full name" error={errors.name} value={address.name} onChange={setAddr('name')} autoComplete="name" maxLength={80} />
                      <Input id="ad-phone" label="Phone" error={errors.phone} value={address.phone} onChange={setAddr('phone')} autoComplete="tel" inputMode="tel" maxLength={20} />
                      <Input id="ad-line1" label="Street address" error={errors.line1} value={address.line1} onChange={setAddr('line1')} autoComplete="address-line1" maxLength={120} wide />
                      <Input id="ad-city" label="City" error={errors.city} value={address.city} onChange={setAddr('city')} autoComplete="address-level2" maxLength={60} />
                      <Input id="ad-postal" label="Postal code (optional)" value={address.postal} onChange={setAddr('postal')} autoComplete="postal-code" maxLength={12} />
                      <div className="sm:col-span-2">
                        <label htmlFor="ad-country" className="field-label">Country</label>
                        <select id="ad-country" className="field cursor-pointer border-brand-200" value={address.country} onChange={setAddr('country')} autoComplete="country">
                          {COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                        </select>
                      </div>
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} />
                      {bkashOnline ? (
                        <button type="button" className="btn w-full bg-[#e2136e] text-[17px] font-medium text-white hover:bg-[#c10f5d] sm:col-span-2" onClick={payWithBkashOnline} disabled={loading}>
                          {loading ? 'Connecting to bKash…' : `Pay ৳${bdt} with bKash`}
                        </button>
                      ) : (
                      <button type="button" className="btn-dark w-full sm:col-span-2" onClick={placeOrder} disabled={loading}>
                        {loading ? 'Placing order…' : method === 'cod' ? `Place order · Pay ${formatPrice(totals.total)} on delivery` : `Place order · ${formatPrice(totals.total)}`}
                      </button>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <p className="mt-6 flex items-center gap-2 text-[14px] text-text-muted">
                <ShieldLockOutline24 className="size-5 shrink-0" strokeWidth={1.5} /> <span>Prices are verified on our server. By paying you agree to our <Link to="/terms" className="underline">Terms</Link>.</span>
              </p>
            </fieldset>
          </div>

          <OrderSummary totals={totals} compactItems={summaryItems} />
        </div>
      </div>
    </section>
  )
}

/** Bag → Checkout → Confirmation, so shoppers always know where they are. */
export function CheckoutSteps({ current }) {
  const steps = [['Bag', '/cart'], ['Checkout', '/checkout'], ['Confirmation']]
  return (
    <ol className="mt-6 flex items-center gap-2 text-[14px] sm:gap-3" aria-label="Checkout progress">
      {steps.map(([label, to], i) => {
        const n = i + 1
        const done = n < current
        const here = n === current
        const dot = <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] ${here || done ? 'bg-brand-900 text-white' : 'border border-brand-300 text-text-muted'}`}>{done ? '✓' : n}</span>
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={here ? 'step' : undefined}>
            {done && to ? <Link to={to} className="flex items-center gap-2 font-medium">{dot}{label}</Link> : <span className={`flex items-center gap-2 ${here ? 'font-medium text-brand-900' : 'text-text-muted'}`}>{dot}{label}</span>}
            {n < steps.length && <span className="h-px w-6 bg-brand-200 sm:w-12" aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}

function Notice({ children }) {
  return <p className="flex gap-2 bg-white p-3 text-[14px] text-text-muted"><CircleInfoOutline24 className="size-5 shrink-0" strokeWidth={1.5} />{children}</p>
}

function Input({ id, label, error, wide, ...props }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} className="field border-brand-200" aria-invalid={!!error} aria-describedby={`${id}-err`} {...props} />
      <p id={`${id}-err`} className="field-error" role={error ? 'alert' : undefined}>{error}</p>
    </div>
  )
}

function MethodTile({ m, active, disabled, onClick }) {
  const LineIcon = m.lineIcon
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={onClick}
      className={`flex flex-col items-start gap-2 border p-4 text-left transition-colors sm:p-5 disabled:cursor-not-allowed disabled:opacity-50 ${active ? 'border-brand-900 bg-brand-100/40' : 'border-brand-200 hover:border-brand-300'}`}
    >
      <span className="flex w-full items-center justify-between gap-3">
        <span className="t-title-product">{m.title}{disabled && <span className="ml-2 align-middle text-[12px] font-normal text-text-muted">Not available yet</span>}</span>
        <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${active ? 'border-brand-900' : 'border-brand-300'}`}>
          {active && <motion.span layoutId="pay-dot" className="size-2.5 rounded-full bg-brand-900" />}
        </span>
      </span>
      <span className="text-[14px] text-text-muted">{m.sub}</span>
      <span className="flex flex-wrap items-center gap-1 [&>svg]:h-7 [&>svg]:w-auto">
        {m.icons?.map((Icon, i) => <Icon key={i} />)}
        {m.badge}
        {LineIcon && <LineIcon className="size-7" strokeWidth={1.4} />}
        {m.via === 'stripe' && <span className="ml-1 text-[12px] text-text-muted">via Stripe</span>}
      </span>
    </button>
  )
}

function PayPalButtons({ email, onBeforePay, emailValid }) {
  const { cart, clearCart } = useShop()
  const navigate = useNavigate()
  const ref = useRef(null)
  const [state, setState] = useState('loading')
  const cartRef = useRef(cart)
  const emailRef = useRef(email)
  const validRef = useRef(emailValid)
  const beforeRef = useRef(onBeforePay)
  beforeRef.current = onBeforePay
  cartRef.current = cart
  emailRef.current = email
  validRef.current = emailValid

  useEffect(() => {
    let buttons
    let cancelled = false
    loadPayPal()
      .then((paypal) => {
        if (cancelled || !ref.current) return
        buttons = paypal.Buttons({
          style: { layout: 'vertical', color: 'black', shape: 'rect', label: 'pay', height: 52 },
          onClick: (_data, actions) => (validRef.current ? actions.resolve() : (beforeRef.current(), actions.reject())),
          createOrder: (_data, actions) => {
            const { lines, subtotal, shipping, total } = priceCart(cartRef.current)
            return actions.order.create({
              intent: 'CAPTURE',
              purchase_units: [{
                description: 'Astrál Beauty order',
                amount: {
                  currency_code: 'USD',
                  value: (total / 100).toFixed(2),
                  breakdown: {
                    item_total: { currency_code: 'USD', value: (subtotal / 100).toFixed(2) },
                    shipping: { currency_code: 'USD', value: (shipping / 100).toFixed(2) },
                  },
                },
                items: lines.map(({ product, qty }) => ({
                  name: product.name.slice(0, 127),
                  sku: product.id,
                  quantity: String(qty),
                  unit_amount: { currency_code: 'USD', value: (product.price / 100).toFixed(2) },
                  category: 'PHYSICAL_GOODS',
                })),
              }],
            })
          },
          onApprove: async (_data, actions) => {
            const order = await actions.order.capture()
            const { total } = priceCart(cartRef.current)
            const conf = await postJson('/api/confirm', { provider: 'paypal', orderId: order?.id, email: emailRef.current.trim(), items: cartRef.current, shipping: order?.purchase_units?.[0]?.shipping })
            saveReceipt({ provider: 'PayPal', ref: conf.data?.ref, id: order?.id, email: emailRef.current.trim(), total, items: cartRef.current })
            clearCart()
            navigate(`/checkout/success?provider=paypal`)
          },
          onError: () => setState('error'),
        })
        if (buttons.isEligible()) buttons.render(ref.current).then(() => !cancelled && setState('ready'))
        else setState('error')
      })
      .catch(() => !cancelled && setState('error'))
    return () => {
      cancelled = true
      try { buttons?.close() } catch { /* ignore */ }
    }
  }, [clearCart, navigate])

  return (
    <div>
      {state === 'loading' && <div className="h-[110px] animate-pulse bg-brand-100" aria-label="Loading PayPal" />}
      {state === 'error' && <p role="alert" className="text-[15px] text-error">PayPal couldn’t load. Please disable content blockers or try again in a moment.</p>}
      <div ref={ref} className={state === 'ready' ? '' : 'hidden'} />
      {PAYPAL_CLIENT_ID === 'test' && state === 'ready' && (
        <p className="mt-3 text-[13px] text-text-muted">PayPal sandbox mode — use a PayPal sandbox test account. No real money is charged.</p>
      )}
    </div>
  )
}

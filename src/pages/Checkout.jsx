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
  AmericanExpressColored32, AppleColored32, GooglePayColored32, LockOutline24, MastercardColored32,
  PaypalColored32, VisaColored32, CreditCardOutline24, ShieldLockOutline24, CircleInfoOutline24,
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

export default function Checkout() {
  useDocumentTitle('Secure Checkout')
  const { cart, totals } = useShop()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [method, setMethod] = useState('card')
  const [status, setStatus] = useState({ state: 'idle', message: params.get('cancelled') ? 'Payment was cancelled — your bag is still here.' : '' })

  if (cart.length === 0) {
    return (
      <section className="min-h-[70vh] bg-white py-16 md:py-24">
        <div className="container-site flex flex-col items-start gap-6">
          <Breadcrumbs items={[['Checkout']]} />
          <h1 className="t-display-md">Checkout</h1>
          <p className="t-body-lg text-text-muted">Your bag is empty, so there’s nothing to pay for yet.</p>
          <Link to="/shop" className="btn-dark">Shop The Collection</Link>
        </div>
      </section>
    )
  }

  const emailValid = EMAIL_RE.test(email.trim())
  const checkEmail = () => {
    if (!emailValid) { setEmailError('Please enter a valid email for your receipt.'); return false }
    setEmailError('')
    return true
  }

  async function payWithStripe() {
    if (!checkEmail()) return
    setStatus({ state: 'loading', message: '' })
    const res = await postJson('/api/checkout', { email: email.trim(), items: cart })
    if (res.ok && typeof res.data.url === 'string' && res.data.url.startsWith('https://checkout.stripe.com/')) {
      saveReceipt({ provider: 'Stripe', email: email.trim(), total: totals.total, items: cart })
      window.location.assign(res.data.url)
      return
    }
    if (res.data?.code === 'stripe_not_configured' || res.status === 404) {
      setMethod('paypal')
      setStatus({ state: 'error', message: 'Card checkout via Stripe isn’t switched on for this store yet — you can pay securely by card or PayPal balance with PayPal below.' })
      return
    }
    setStatus({ state: 'error', message: res.data?.error || 'We could not start the payment. Please try again.' })
  }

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
        <Breadcrumbs items={[['Your Bag', '/cart'], ['Checkout']]} />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <SplitWords as="h1" inView={false} text="Secure Checkout" className="t-display-md" />
          <p className="flex items-center gap-2 text-[15px] text-text-muted"><LockOutline24 className="size-5" strokeWidth={1.5} /> 256-bit TLS encryption</p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px]">
          <div className="flex flex-col gap-10">
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-4 t-title-card">1. Contact</legend>
              <label htmlFor="co-email" className="field-label">Email for your receipt</label>
              <input
                id="co-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => email && checkEmail()}
                aria-invalid={!!emailError}
                aria-describedby="co-email-err"
                className="field border-brand-200"
                placeholder="you@example.com"
              />
              <p id="co-email-err" className="field-error" role={emailError ? 'alert' : undefined}>{emailError}</p>
              <p className="text-[14px] text-text-muted">Shipping address is collected securely by your payment provider.</p>
            </fieldset>

            <fieldset>
              <legend className="mb-4 t-title-card">2. Payment</legend>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                <MethodTile active={method === 'card'} onClick={() => setMethod('card')} title="Card, Apple Pay & Google Pay" sub="Powered by Stripe">
                  <VisaColored32 /><MastercardColored32 /><AmericanExpressColored32 /><AppleColored32 /><GooglePayColored32 />
                </MethodTile>
                <MethodTile active={method === 'paypal'} onClick={() => setMethod('paypal')} title="PayPal" sub="PayPal balance, Pay Later or card">
                  <PaypalColored32 />
                </MethodTile>
              </div>

              <AnimatePresence>
                {status.message && (
                  <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className={`mt-5 flex gap-2 p-4 text-[15px] ${status.state === 'error' ? 'bg-brand-100 text-brand-900' : 'bg-surface-50'}`}>
                    <CircleInfoOutline24 className="size-5 shrink-0" strokeWidth={1.5} /> {status.message}
                  </motion.p>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {method === 'card' ? (
                  <motion.div key="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4, ease: EASE }} className="mt-6 flex flex-col gap-4 bg-surface-50 p-6">
                    <p className="flex items-start gap-3 t-body-md text-text-muted">
                      <CreditCardOutline24 className="mt-0.5 size-6 shrink-0 text-brand-900" strokeWidth={1.5} />
                      You’ll be taken to Stripe’s secure, PCI-DSS Level 1 payment page. Your card details never touch our servers.
                    </p>
                    <button type="button" className="btn-dark w-full" onClick={payWithStripe} disabled={status.state === 'loading'}>
                      {status.state === 'loading' ? 'Connecting to Stripe…' : `Pay ${formatPrice(totals.total)}`}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="paypal" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4, ease: EASE }} className="mt-6 bg-surface-50 p-6">
                    <PayPalButtons email={email} onBeforePay={checkEmail} emailValid={emailValid} />
                  </motion.div>
                )}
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

function MethodTile({ active, onClick, title, sub, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-start gap-3 border p-5 text-left transition-colors ${active ? 'border-brand-900 bg-brand-100/40' : 'border-brand-200 hover:border-brand-300'}`}
    >
      <span className="flex w-full items-center justify-between">
        <span className="t-title-product">{title}</span>
        <span className={`grid size-5 place-items-center rounded-full border ${active ? 'border-brand-900' : 'border-brand-300'}`}>
          {active && <motion.span layoutId="pay-dot" className="size-2.5 rounded-full bg-brand-900" />}
        </span>
      </span>
      <span className="text-[14px] text-text-muted">{sub}</span>
      <span className="flex flex-wrap gap-1 [&>svg]:h-7 [&>svg]:w-auto">{children}</span>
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
                description: 'Astrá Beauty order',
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
            saveReceipt({ provider: 'PayPal', id: order?.id, email: emailRef.current.trim(), total, items: cartRef.current })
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

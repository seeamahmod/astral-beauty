import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { getProduct } from '../data/products.js'
import { areaFromCity, BD_SHIPPING_BDT, formatPrice, priceCart } from '../data/catalog.js'
import { postJson, useDocumentTitle, EMAIL_RE } from '../lib/utils.js'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { EASE, SplitWords } from '../components/motion.jsx'
import { OrderSummary } from './Cart.jsx'
import Dropdown from '../components/Dropdown.jsx'
import { COUNTRIES, COUNTRY_BY_CODE } from '../components/countries.jsx'
import { postalLabel, regionsFor } from '../data/regions.js'
import { isMethodAvailable } from '../data/payments.js'
import {
  AmericanExpressColored32, AppleColored32, BankAccountColored32, DiscoverColored32, GooglePayColored32, LockOutline24,
  MastercardColored32, MoneyBillOutline24, PaypalColored32, VisaColored32, ShieldLockOutline24, CircleInfoOutline24, JcbColored32, EftposColored32,
} from '../components/icons'
import { BkashLogo, NagadLogo, WalletMark } from '../components/PaymentLogos.jsx'

export const RECEIPT_KEY = 'astra:receipt'

// Demo payments: every field takes digits only, any numbers work and nothing is charged.
// `fields`: [key, label, minDigits, maxDigits, placeholder, format?]. The first field's last 4 digits go on the receipt.
const groups4 = (d) => d.replace(/(\d{4})(?=\d)/g, '$1 ')
const expiry = (d) => (d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d)
const CARD = [['number', 'Card number', 12, 19, '4242 4242 4242 4242', groups4], ['expiry', 'Expiry (MM/YY)', 4, 4, '12/28', expiry], ['cvc', 'CVC', 3, 4, '123']]
const OTP = ['otp', 'Verification code (OTP)', 6, 6, '123456']
/** Mobile wallets: number + PIN (+ OTP). */
const wallet = (label, min, max, ph, pinMax = 6, otp = true) => [['number', label, min, max, ph], ['pin', 'PIN', 4, pinMax, '••••'], ...(otp ? [OTP] : [])]
/** Buy now, pay later: mobile number + OTP. */
const bnpl = (min = 8, max = 15, ph = '07700900123') => [['number', 'Mobile number', min, max, ph], OTP]
/** Online banking: account number + banking PIN. */
const banking = (label = 'Bank account number', min = 8, max = 18) => [['number', label, min, max, '0123456789'], ['pin', 'Online banking PIN', 4, 6, '••••']]
const mark = (text, bg, fg) => <WalletMark bg={bg} fg={fg}>{text}</WalletMark>

// Order matters: card first, then local methods, then the other common ones.
export const METHODS = [
  { id: 'card', title: 'Credit / debit card', sub: 'Visa, Mastercard, Amex, Discover', icons: [VisaColored32, MastercardColored32, AmericanExpressColored32, DiscoverColored32], fields: CARD },

  // Bangladesh
  { id: 'bkash', title: 'bKash', sub: 'Pay from your bKash wallet', badge: <BkashLogo />, fields: wallet('bKash wallet number', 11, 11, '01XXXXXXXXX', 5) },
  { id: 'nagad', title: 'Nagad', sub: 'Pay from your Nagad wallet', badge: <NagadLogo />, fields: wallet('Nagad wallet number', 11, 11, '01XXXXXXXXX', 4) },
  { id: 'rocket', title: 'Rocket', sub: 'Dutch-Bangla Bank mobile banking', badge: mark('Rocket', '#8c3494'), fields: wallet('Rocket account number', 12, 12, '01XXXXXXXXXX', 4) },
  { id: 'upay', title: 'Upay', sub: 'Pay from your Upay wallet', badge: mark('Upay', '#0b4ea2', '#ffd200'), fields: wallet('Upay wallet number', 11, 11, '01XXXXXXXXX', 4) },
  // India
  { id: 'upi', title: 'UPI', sub: 'Pay from any UPI app', badge: mark('UPI', '#097939'), fields: [['number', 'Mobile number linked to UPI', 10, 10, '9876543210'], ['pin', 'UPI PIN', 4, 6, '••••']] },
  { id: 'paytm', title: 'Paytm', sub: 'Paytm wallet or Paytm UPI', badge: mark('Paytm', '#00baf2'), fields: wallet('Paytm mobile number', 10, 10, '9876543210', 4, false) },
  { id: 'phonepe', title: 'PhonePe', sub: 'Pay with PhonePe', badge: mark('PhonePe', '#5f259f'), fields: [['number', 'PhonePe mobile number', 10, 10, '9876543210'], ['pin', 'UPI PIN', 4, 6, '••••']] },
  // United States & Canada
  { id: 'venmo', title: 'Venmo', sub: 'Pay with your Venmo balance', badge: mark('Venmo', '#008cff'), fields: wallet('Venmo mobile number', 10, 10, '2025550123', 4, false) },
  { id: 'cashapp', title: 'Cash App Pay', sub: 'Pay with Cash App', badge: mark('Cash App', '#00d632'), fields: wallet('Cash App mobile number', 10, 10, '2025550123', 4, false) },
  { id: 'interac', title: 'Interac e-Transfer', sub: 'Pay from your Canadian bank', badge: mark('Interac', '#fdb913', '#000'), fields: banking('Mobile number for Interac', 10, 10) },
  { id: 'affirm', title: 'Affirm', sub: 'Pay over time with Affirm', badge: mark('affirm', '#4a4af4'), fields: bnpl(10, 10, '2025550123') },
  // Australia & New Zealand
  { id: 'eftpos', title: 'eftpos', sub: 'Australian debit cards', icons: [EftposColored32], fields: CARD },
  { id: 'payid', title: 'PayID', sub: 'Instant bank payment', badge: mark('PayID', '#1a1a1a'), fields: banking('PayID mobile number', 9, 10) },
  { id: 'afterpay', title: 'Afterpay', sub: 'Pay in 4 interest-free instalments', badge: mark('afterpay', '#b2fce4', '#000'), fields: bnpl() },
  // United Kingdom & Europe
  { id: 'clearpay', title: 'Clearpay', sub: 'Pay in 4 interest-free instalments', badge: mark('clearpay', '#b2fce4', '#000'), fields: bnpl() },
  { id: 'klarna', title: 'Klarna', sub: 'Pay now, later or in instalments', badge: mark('Klarna.', '#ffa8cd', '#0b051d'), fields: bnpl() },
  { id: 'ideal', title: 'iDEAL', sub: 'Pay from your Dutch bank', badge: mark('iDEAL', '#cc0066'), fields: banking() },
  { id: 'cartesbancaires', title: 'Cartes Bancaires', sub: 'French debit and credit cards', badge: mark('CB', '#1c4e9b'), fields: CARD },
  { id: 'satispay', title: 'Satispay', sub: 'Pay with the Satispay app', badge: mark('Satispay', '#ef4234'), fields: wallet('Satispay mobile number', 9, 10, '3123456789', 6, false) },
  { id: 'bizum', title: 'Bizum', sub: 'Instant payment from your Spanish bank', badge: mark('bizum', '#05c3dd'), fields: wallet('Bizum mobile number', 9, 9, '612345678', 6, false) },
  { id: 'swish', title: 'Swish', sub: 'Pay with Swish', badge: mark('Swish', '#e94e1b'), fields: [['number', 'Swish mobile number', 9, 10, '0701234567'], ['pin', 'BankID code', 6, 6, '••••••']] },
  { id: 'sepa', title: 'SEPA Direct Debit', sub: 'Pay from a euro bank account', badge: mark('SEPA', '#10298e'), fields: banking('Account number (IBAN digits)', 10, 24) },
  // Middle East
  { id: 'mada', title: 'mada', sub: 'Saudi debit cards', badge: mark('mada', '#84b740'), fields: CARD },
  { id: 'stcpay', title: 'STC Pay', sub: 'Pay with your STC Pay wallet', badge: mark('stc pay', '#4f008c'), fields: [['number', 'STC Pay mobile number', 10, 10, '0501234567'], OTP] },
  { id: 'tabby', title: 'Tabby', sub: 'Split into 4 interest-free payments', badge: mark('tabby', '#3bffc1', '#000'), fields: bnpl(9, 10, '0501234567') },
  { id: 'tamara', title: 'Tamara', sub: 'Pay in 3 or 4, no interest', badge: mark('tamara', '#1d1d1b'), fields: bnpl(9, 10, '0501234567') },
  // South-East Asia
  { id: 'paynow', title: 'PayNow', sub: 'Instant payment from your Singapore bank', badge: mark('PayNow', '#7b1fa2'), fields: [['number', 'Mobile number linked to PayNow', 8, 8, '81234567'], OTP] },
  { id: 'grabpay', title: 'GrabPay', sub: 'Pay with your GrabPay wallet', badge: mark('GrabPay', '#00b14f'), fields: wallet('Grab mobile number', 8, 11, '81234567', 6, false) },
  { id: 'fpx', title: 'FPX', sub: 'Pay from your Malaysian bank', badge: mark('FPX', '#1c3f94'), fields: banking() },
  { id: 'tng', title: 'Touch ’n Go eWallet', sub: 'Pay with your eWallet', badge: mark('TnG', '#005abb'), fields: wallet('eWallet mobile number', 10, 11, '0123456789', 6, false) },
  // Japan
  { id: 'jcb', title: 'JCB', sub: 'Japanese credit cards', icons: [JcbColored32], fields: CARD },
  { id: 'paypay', title: 'PayPay', sub: 'Pay with the PayPay app', badge: mark('PayPay', '#ff0033'), fields: wallet('PayPay mobile number', 10, 11, '09012345678', 4, false) },
  { id: 'konbini', title: 'Konbini', sub: 'Pay in cash at a convenience store', badge: mark('Konbini', '#e60012'), fields: [['number', 'Mobile number for your payment slip', 10, 11, '09012345678']] },

  // Other common methods
  { id: 'googlepay', title: 'Google Pay', sub: 'Pay with the card saved in Google Pay', icons: [GooglePayColored32], fields: [['number', 'Phone number linked to Google Pay', 8, 15, '01711000000'], ['pin', 'Google Pay PIN', 4, 6, '••••']] },
  { id: 'applepay', title: 'Apple Pay', sub: 'Pay with the card in your Apple Wallet', icons: [AppleColored32], fields: [['number', 'Phone number linked to Apple Pay', 8, 15, '01711000000'], ['pin', 'Device passcode', 4, 6, '••••']] },
  { id: 'paypal', title: 'PayPal', sub: 'PayPal balance or linked card', icons: [PaypalColored32], fields: [['number', 'PayPal account number', 8, 15, '12345678'], ['pin', 'PayPal PIN', 4, 6, '••••']] },
  { id: 'bank', title: 'Bank transfer', sub: 'Pay from your bank account', icons: [BankAccountColored32], fields: [['number', 'Account number', 8, 18, '0123456789'], ['routing', 'Routing / sort code', 6, 11, '021000021']] },
  { id: 'cod', title: 'Cash on delivery', sub: 'Pay in cash when your order arrives', lineIcon: MoneyBillOutline24, fields: [] },
]
const SECRET = new Set(['pin', 'cvc', 'otp'])

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name, icon: c.Flag }))
const DIAL_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: `${c.name} (${c.dial})`, short: c.dial, icon: c.Flag }))
const emptyAddress = { name: '', phone: '', line1: '', city: '', state: '', postal: '', country: 'BD' }

// After a failed check, bring the first field that needs attention into view.
const focusFirstError = () => setTimeout(() => {
  const el = document.querySelector('[aria-invalid="true"]')
  if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }) }
}, 0)

export default function Checkout() {
  useDocumentTitle('Secure Checkout')
  const { cart, totals, clearCart, coupon } = useShop()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState(emptyAddress)
  const [method, setMethod] = useState('card')
  const [pay, setPay] = useState({})
  const [errors, setErrors] = useState({})
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState({ state: 'idle', message: '' })
  const [areaPicked, setAreaPicked] = useState(null) // Bangladesh: null = follow the city field
  const [dialCountry, setDialCountry] = useState(null) // null = follow the delivery country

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

  // Only the methods offered in the delivery country; fall back to card if the chosen one isn't.
  const available = METHODS.filter((m) => isMethodAvailable(m.id, address.country))
  const current = available.find((m) => m.id === method) || available[0]
  // Shipping depends on where the order goes; in Bangladesh, on inside or outside Dhaka.
  const area = address.country === 'BD' ? areaPicked || areaFromCity(address.city) : null
  const priced = priceCart(cart, totals.discount > 0 || totals.coupon?.freeShipping ? coupon : '', { country: address.country, area })
  const countryName = COUNTRY_BY_CODE[address.country]?.name
  const regions = regionsFor(address.country)
  // Phone prefix follows the delivery country until the shopper picks another one.
  const dial = COUNTRY_BY_CODE[dialCountry || address.country]?.dial || ''
  const phoneDigits = address.phone.replace(/\D/g, '')
  const fullPhone = `${dial} ${phoneDigits.replace(/^0/, '')}`
  const inCountry = /^(United|Netherlands)/.test(countryName || '') ? `the ${countryName}` : countryName
  const setAddr = (k) => (e) => setAddress((a) => ({ ...a, [k]: e.target.value }))
  const setDigits = (k, max) => (e) => setPay((p) => ({ ...p, [`${current.id}.${k}`]: e.target.value.replace(/\D/g, '').slice(0, max) }))
  const digits = (k) => pay[`${current.id}.${k}`] || ''

  function validate() {
    const e = {}
    if (!EMAIL_RE.test(email.trim())) e.email = 'Please enter a valid email address.'
    if (!address.name.trim()) e.name = 'Please enter your full name.'
    if (phoneDigits.length < 6 || phoneDigits.length > 14) e.phone = 'Please enter a valid phone number (6–14 digits).'
    if (address.line1.trim().length < 4) e.line1 = 'Please enter your street address.'
    if (address.city.trim().length < 2) e.city = 'Please enter your city.'
    if (regions && !address.state) e.state = `Please choose your ${regions.label.toLowerCase()}.`
    for (const [k, label, min, max] of current.fields) {
      if (digits(k).length < min) e[`pay.${k}`] = min === max ? `${label} must be ${min} digits.` : `${label} must be at least ${min} digits.`
    }
    if (current.id === 'card' && !e['pay.expiry']) {
      const mm = Number(digits('expiry').slice(0, 2))
      if (mm < 1 || mm > 12) e['pay.expiry'] = 'Enter a month from 01 to 12.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function placeOrder(ev) {
    ev.preventDefault()
    if (!validate()) return focusFirstError()
    setStatus({ state: 'loading', message: '' })
    const first = current.fields[0]?.[0]
    const res = await postJson('/api/order', {
      method: current.id, email: email.trim(), items: cart, website, coupon: totals.discount > 0 || totals.coupon?.freeShipping ? coupon : '',
      address: { ...address, area, name: address.name.trim(), phone: fullPhone, line1: address.line1.trim(), city: address.city.trim(), postal: address.postal.trim() },
      // Only the last four digits ever leave the browser — never full numbers, PINs, CVCs or OTPs.
      ...(first ? { last4: digits(first).slice(-4) } : {}),
    })
    if (res.ok && res.data?.order) {
      try { sessionStorage.setItem(RECEIPT_KEY, JSON.stringify({ ...res.data.order, methodTitle: current.title })) } catch { /* ignore */ }
      clearCart()
      navigate('/checkout/success')
      return
    }
    if (res.data?.errors) { setErrors(res.data.errors); focusFirstError() }
    setStatus({ state: 'error', message: res.status === 404 ? 'Ordering is only available on the live site.' : res.data?.errors?.payment || res.data?.errors?.coupon || res.data?.error || 'Please check the highlighted fields.' })
  }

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
          <form onSubmit={placeOrder} noValidate className="flex flex-col gap-10">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-4 t-title-card">1. Contact</legend>
              <Input id="co-email" label="Email address" type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} required />
              <p className="text-[14px] text-text-muted">You’ll need it with your order number to track your order.</p>
            </fieldset>

            <fieldset>
              <legend className="mb-4 t-title-card">2. Delivery</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="ad-name" label="Full name" error={errors.name} value={address.name} onChange={setAddr('name')} autoComplete="name" maxLength={80} />
                <div>
                  <label htmlFor="ad-phone" className="field-label">Phone</label>
                  <div className="flex">
                    <Dropdown id="ad-dial" variant="field" align="left" ariaLabel={`Country code: ${dial}`} value={dialCountry || address.country} onChange={setDialCountry}
                      options={DIAL_OPTIONS} className="w-[132px] shrink-0" buttonClassName="border-brand-200 border-r-0 gap-1.5! px-3! [&_.truncate]:overflow-visible" panelClassName="w-72" />
                    <input id="ad-phone" className="field min-w-0 border-brand-200" value={address.phone} onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value.replace(/\D/g, '').slice(0, 14) }))}
                      autoComplete="tel-national" inputMode="tel" maxLength={14} placeholder={address.country === 'BD' ? '1711000000' : 'Phone number'} aria-invalid={!!errors.phone} aria-describedby="ad-phone-err" />
                  </div>
                  <p id="ad-phone-err" className="field-error" role={errors.phone ? 'alert' : undefined}>{errors.phone}</p>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ad-country" className="field-label">Country</label>
                  <Dropdown id="ad-country" variant="field" align="left" buttonClassName="border-brand-200" value={address.country}
                    onChange={(v) => setAddress((a) => (a.country === v ? a : { ...a, country: v, state: '' }))} options={COUNTRY_OPTIONS} />
                </div>
                <Input id="ad-line1" label="Street address" error={errors.line1} value={address.line1} onChange={setAddr('line1')} autoComplete="address-line1" maxLength={120} wide />
                <Input id="ad-city" label="City" error={errors.city} value={address.city} onChange={setAddr('city')} autoComplete="address-level2" maxLength={60} />
                {regions && (
                  <div>
                    <label htmlFor="ad-state" className="field-label">{regions.label}</label>
                    <Dropdown id="ad-state" variant="field" align="left" buttonClassName="border-brand-200" value={address.state} placeholder={`Choose ${regions.label.toLowerCase()}`}
                      invalid={!!errors.state} describedBy="ad-state-err" onChange={(v) => setAddress((a) => ({ ...a, state: v }))}
                      options={regions.list.map(([value, label]) => ({ value, label }))} />
                    <p id="ad-state-err" className="field-error" role={errors.state ? 'alert' : undefined}>{errors.state}</p>
                  </div>
                )}
                <Input id="ad-postal" label={`${postalLabel(address.country)} (optional)`} value={address.postal} onChange={setAddr('postal')} autoComplete="postal-code" maxLength={12} />
                {address.country === 'BD' && (
                  <div>
                    <label htmlFor="ad-area" className="field-label">Delivery area</label>
                    <Dropdown id="ad-area" variant="field" align="left" buttonClassName="border-brand-200" value={area} onChange={setAreaPicked}
                      options={[{ value: 'dhaka', label: `Inside Dhaka · ৳${BD_SHIPPING_BDT.dhaka} delivery` }, { value: 'outside', label: `Outside Dhaka · ৳${BD_SHIPPING_BDT.outside} delivery` }]} />
                  </div>
                )}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 t-title-card">3. Payment</legend>
              <p className="mb-4 text-[14px] text-text-muted" aria-live="polite">Showing payment options available in {inCountry}. Change your country above to see others.</p>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                {available.map((m) => (
                  <MethodTile key={m.id} m={m} active={current.id === m.id} onClick={() => { setMethod(m.id); setStatus({ state: 'idle', message: '' }); setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('pay.')))) }} />
                ))}
              </div>

              <motion.div key={current.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="mt-6 flex flex-col gap-5 bg-surface-50 p-5 sm:p-6">
                {current.fields.length > 0 ? (
                  <>
                    <Notice>Demo payment: type any numbers. Nothing is charged, and only the last 4 digits are kept for your receipt.</Notice>
                    <div className={`grid gap-4 ${current.fields.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                      {current.fields.map(([k, label, , max, placeholder, format]) => {
                        const v = digits(k)
                        return (
                          <Input
                            key={`${current.id}-${k}`}
                            id={`pay-${k}`}
                            label={label}
                            error={errors[`pay.${k}`]}
                            value={format ? format(v) : v}
                            onChange={setDigits(k, max)}
                            inputMode="numeric"
                            autoComplete="off"
                            type={SECRET.has(k) ? 'password' : 'text'}
                            maxLength={max + (format ? Math.ceil(max / 4) : 0)}
                            placeholder={placeholder}
                          />
                        )
                      })}
                    </div>
                  </>
                ) : (
                  <p className="flex items-start gap-3 t-body-md text-text-muted"><MoneyBillOutline24 className="mt-0.5 size-6 shrink-0 text-brand-900" strokeWidth={1.5} /> Pay {formatPrice(priced.total)} in cash to the courier when your order arrives. Please keep the exact amount ready.</p>
                )}
              </motion.div>

              <AnimatePresence>
                {status.message && (
                  <motion.p key={status.message} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-5 flex gap-2 bg-brand-100 p-4 text-[15px] text-brand-900">
                    <CircleInfoOutline24 className="size-5 shrink-0" strokeWidth={1.5} /> {status.message}
                  </motion.p>
                )}
              </AnimatePresence>

              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <button type="submit" className="btn-dark mt-6 w-full" disabled={loading}>
                {loading ? 'Placing your order…' : current.id === 'cod' ? `Place order · Pay ${formatPrice(priced.total)} on delivery` : `Pay ${formatPrice(priced.total)} with ${current.title.replace('Credit / debit card', 'card')}`}
              </button>
              <p className="mt-4 flex items-center gap-2 text-[14px] text-text-muted">
                <ShieldLockOutline24 className="size-5 shrink-0" strokeWidth={1.5} /> <span>Prices are verified on our server. By placing your order you agree to our <Link to="/terms" className="underline">Terms</Link>.</span>
              </p>
            </fieldset>
          </form>

          <OrderSummary totals={priced} country={address.country} compactItems={summaryItems} />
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

function MethodTile({ m, active, onClick }) {
  const LineIcon = m.lineIcon
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-start gap-2 border p-4 text-left transition-colors sm:p-5 ${active ? 'border-brand-900 bg-brand-100/40' : 'border-brand-200 hover:border-brand-300'}`}
    >
      <span className="flex w-full items-center justify-between gap-3">
        <span className="t-title-product">{m.title}</span>
        <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${active ? 'border-brand-900' : 'border-brand-300'}`}>
          {active && <motion.span layoutId="pay-dot" className="size-2.5 rounded-full bg-brand-900" />}
        </span>
      </span>
      <span className="text-[14px] text-text-muted">{m.sub}</span>
      <span className="flex flex-wrap items-center gap-1 [&>svg]:h-7 [&>svg]:w-auto">
        {m.icons?.map((Icon, i) => <Icon key={i} />)}
        {m.badge}
        {LineIcon && <LineIcon className="size-7" strokeWidth={1.4} />}
      </span>
    </button>
  )
}

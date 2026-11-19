import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { getProduct } from '../data/products.js'
import { formatPrice, shippingText } from '../data/catalog.js'
import { useDocumentTitle } from '../lib/utils.js'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { FreeShippingMeter, QtyStepper } from '../components/Overlays.jsx'
import { EASE, SplitWords } from '../components/motion.jsx'
import { TrashOutline24, XmarkOutline24 } from '../components/icons'
import { CheckoutSteps } from './Checkout.jsx'

export default function Cart() {
  useDocumentTitle('Your bag')
  const { cart, totals, setQty, removeFromCart, clearCart } = useShop()
  return (
    <section className="min-h-[70vh] bg-white pt-10 pb-16 md:pt-14 md:pb-24">
      <div className="container-site">
        <Breadcrumbs items={[['Your bag']]} />
        {cart.length > 0 && <CheckoutSteps current={1} />}
        <SplitWords as="h1" inView={false} text="Your bag" className="mt-6 t-display-md" />
        {cart.length === 0 ? (
          <div className="mt-12 flex flex-col items-start gap-6 bg-surface-50 p-8 md:p-14">
            <p className="t-headline-sm">Your bag is empty</p>
            <p className="t-body-md text-text-muted">Looks like you haven’t added anything yet.</p>
            <Link to="/shop" className="btn-dark">Continue shopping</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px]">
            <ul>
              <AnimatePresence initial={false}>
                {cart.map(({ id, qty }) => {
                  const p = getProduct(id)
                  return (
                    <motion.li key={id} layout exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.45, ease: EASE }} className="flex gap-5 border-b border-brand-100 py-6 first:pt-0">
                      <Link to={`/product/${id}`} className="h-36 w-28 shrink-0 overflow-hidden bg-surface-50 sm:h-44 sm:w-36">
                        <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between gap-3">
                        <div className="flex justify-between gap-3">
                          <div>
                            <Link to={`/product/${id}`} className="t-title-card leading-tight">{p.name}</Link>
                            <p className="mt-2 text-[15px] text-text-muted">{[p.shade, p.size].filter(Boolean).join(' · ')}</p>
                          </div>
                          <p className="text-[17px] font-medium whitespace-nowrap">{formatPrice(p.price * qty)}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <QtyStepper value={qty} onChange={(v) => setQty(id, v)} label={`Quantity of ${p.name}`} />
                          <button type="button" onClick={() => removeFromCart(id)} className="flex items-center gap-1 text-[15px] text-text-muted hover:text-brand-900">
                            <TrashOutline24 className="size-5" strokeWidth={1.5} /> Remove
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
              <li className="pt-6">
                <button type="button" onClick={clearCart} className="text-[15px] underline underline-offset-4">Clear bag</button>
              </li>
            </ul>
            <OrderSummary totals={totals}>
              <Link to="/checkout" className="btn-dark w-full">Proceed to checkout</Link>
              <Link to="/shop" className="mt-3 block text-center text-[15px] underline underline-offset-4">Continue shopping</Link>
            </OrderSummary>
          </div>
        )}
      </div>
    </section>
  )
}

export function OrderSummary({ totals, children, compactItems, country }) {
  return (
    <aside className="h-fit bg-surface-50 p-6 md:p-8 lg:sticky lg:top-28">
      <p className="t-title-card">Order summary</p>
      {compactItems && <div className="mt-6">{compactItems}</div>}
      <div className="my-6"><FreeShippingMeter subtotal={totals.subtotal} /></div>
      <CouponBox />
      <dl className="mt-6 flex flex-col gap-2 text-[16px]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        {totals.discount > 0 && (
          <div className="flex justify-between text-success"><dt>Discount ({totals.coupon.code})</dt><dd>−{formatPrice(totals.discount)}</dd></div>
        )}
        <div className="flex justify-between gap-4 text-text-muted"><dt>Shipping{totals.shippingInfo && totals.shipping ? <span className="block text-[13px]">{totals.shippingInfo.label} · {totals.shippingInfo.days} days</span> : null}</dt><dd className="text-right">{shippingText(totals.shipping, country)}</dd></div>
        <div className="flex justify-between text-text-muted"><dt>Taxes</dt><dd>Included</dd></div>
        <div className="mt-3 flex justify-between border-t border-brand-200 pt-4 text-[20px] font-medium"><dt>{totals.shipping == null ? 'Estimated total' : 'Total'}</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>
      <div className="mt-6">{children}</div>
    </aside>
  )
}

/** Coupon code entry: apply, show what it does, or remove it. */
function CouponBox() {
  const { coupon, totals, applyCoupon, removeCoupon } = useShop()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const applied = coupon && totals.coupon && !totals.coupon.error

  const submit = (e) => {
    e.preventDefault()
    if (!code.trim()) { setError('Enter a coupon code.'); return }
    const r = applyCoupon(code)
    if (r?.error) setError(r.error)
    else { setError(''); setCode('') }
  }

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 border border-dashed border-brand-300 bg-white px-4 py-3 text-[15px]">
        <span><strong className="tracking-wide">{totals.coupon.code}</strong><span className="block text-text-muted">{totals.coupon.label}</span></span>
        <button type="button" onClick={removeCoupon} className="grid size-9 shrink-0 place-items-center text-text-muted hover:text-brand-900" aria-label={`Remove coupon ${totals.coupon.code}`}>
          <XmarkOutline24 className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="coupon" className="field-label">Coupon code</label>
      <div className="flex">
        <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError('') }} maxLength={24} autoComplete="off" spellCheck="false"
          placeholder="e.g. WELCOME10" aria-invalid={!!error} aria-describedby="coupon-err" className="field h-12 border-brand-200 uppercase placeholder:normal-case" />
        <button type="submit" className="btn-dark h-12 shrink-0 px-5 normal-case">Apply</button>
      </div>
      <p id="coupon-err" className="field-error" role={error ? 'alert' : undefined}>
        {error || (coupon && totals.coupon?.error ? `${coupon}: ${totals.coupon.error}` : '')}
      </p>
    </form>
  )
}

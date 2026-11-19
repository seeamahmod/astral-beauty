import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { PRODUCTS, getProduct } from '../data/products.js'
import { FREE_SHIPPING_THRESHOLD, formatPrice, shippingText } from '../data/catalog.js'
import { EASE } from './motion.jsx'
import { MagnifierOutline24, MinusOutline24, PlusOutline24, TrashOutline24, XmarkOutline24, CircleCheckOutline24 } from './icons'

function useLockScroll(locked) {
  useEffect(() => {
    if (!locked) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [locked])
}

function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
}

export function QtyStepper({ value, onChange, min = 1, max = 10, size = 'md', label = 'Quantity' }) {
  const s = size === 'sm' ? 'h-10' : 'h-14'
  return (
    <div className={`inline-flex ${s} items-center border border-brand-200`} role="group" aria-label={label}>
      <button type="button" className={`grid ${s} w-10 place-items-center disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <MinusOutline24 className="size-4" />
      </button>
      <span className="w-8 text-center text-[16px] font-medium tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`grid ${s} w-10 place-items-center disabled:opacity-30`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <PlusOutline24 className="size-4" />
      </button>
    </div>
  )
}

export function FreeShippingMeter({ subtotal }) {
  const left = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  return (
    <div>
      <p className="mb-2 text-[15px] text-brand-900">
        {left === 0 ? 'You’ve unlocked free worldwide shipping.' : <>You’re <strong>{formatPrice(left)}</strong> away from free shipping.</>}
      </p>
      <div className="h-1 w-full bg-brand-100">
        <motion.div className="h-full bg-brand-900" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: EASE }} />
      </div>
    </div>
  )
}

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, cart, totals, setQty, removeFromCart, count } = useShop()
  const navigate = useNavigate()
  const close = () => setDrawerOpen(false)
  useLockScroll(drawerOpen)
  useEscape(drawerOpen, close)

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <motion.button
            type="button"
            aria-label="Close bag"
            className="absolute inset-0 h-full w-full bg-brand-900/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            className="absolute top-0 right-0 flex h-full w-full max-w-[480px] flex-col bg-white"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="flex items-center justify-between border-b border-brand-100 px-5 py-5 sm:px-8">
              <p className="t-title-card">Your bag ({count})</p>
              <button type="button" onClick={close} className="grid size-11 place-items-center rounded-pill bg-surface-shade hover:bg-brand-100" aria-label="Close bag">
                <XmarkOutline24 />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
                <p className="t-headline-sm">Your bag is empty</p>
                <p className="t-body-md text-text-muted">Discover formulas made to enhance your natural beauty.</p>
                <button type="button" className="btn-soft" onClick={() => { close(); navigate('/shop') }}>Shop now</button>
              </div>
            ) : (
              <>
                <div className="px-5 pt-5 sm:px-8"><FreeShippingMeter subtotal={totals.subtotal} /></div>
                <ul className="flex-1 overflow-y-auto px-5 py-4 sm:px-8">
                  <AnimatePresence initial={false}>
                    {cart.map(({ id, qty }) => {
                      const p = getProduct(id)
                      return (
                        <motion.li
                          key={id}
                          layout
                          initial={{ opacity: 0, x: 40 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          className="mb-4 flex gap-4 border-b border-brand-100 pb-4"
                        >
                          <Link to={`/product/${id}`} onClick={close} className="h-[110px] w-[90px] shrink-0 overflow-hidden bg-surface-50">
                            <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                          </Link>
                          <div className="flex flex-1 flex-col justify-between gap-2">
                            <div className="flex justify-between gap-2">
                              <div>
                                <Link to={`/product/${id}`} onClick={close} className="t-title-product leading-tight">{p.name}</Link>
                                {p.shade && <p className="mt-1 text-[14px] text-text-muted">{p.shade}</p>}
                              </div>
                              <button type="button" onClick={() => removeFromCart(id)} className="grid size-9 shrink-0 place-items-center text-text-muted hover:text-brand-900" aria-label={`Remove ${p.name}`}>
                                <TrashOutline24 className="size-5" strokeWidth={1.5} />
                              </button>
                            </div>
                            <div className="flex items-end justify-between">
                              <QtyStepper size="sm" value={qty} onChange={(v) => setQty(id, v)} label={`Quantity of ${p.name}`} />
                              <p className="text-[16px] font-medium">{formatPrice(p.price * qty)}</p>
                            </div>
                          </div>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-brand-100 bg-surface-50 px-5 py-6 sm:px-8">
                  <div className="mb-1 flex justify-between text-[16px]"><span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span></div>
                  {totals.discount > 0 && <div className="mb-1 flex justify-between text-[16px] text-success"><span>Discount ({totals.coupon.code})</span><span>−{formatPrice(totals.discount)}</span></div>}
                  <div className="mb-4 flex justify-between text-[16px] text-text-muted"><span>Shipping</span><span>{shippingText(totals.shipping)}</span></div>
                  <div className="mb-5 flex justify-between text-[20px] font-medium"><span>{totals.shipping == null ? 'Estimated total' : 'Total'}</span><span>{formatPrice(totals.total)}</span></div>
                  <button type="button" className="btn-dark w-full" onClick={() => { close(); navigate('/checkout') }}>Secure checkout</button>
                  <button type="button" className="mt-3 w-full py-2 text-center text-[15px] underline underline-offset-4" onClick={() => { close(); navigate('/cart') }}>View full bag</button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useShop()
  const [q, setQ] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const close = () => { setSearchOpen(false); setQ('') }
  useLockScroll(searchOpen)
  useEscape(searchOpen, close)

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return PRODUCTS.slice(0, 4)
    return PRODUCTS.filter((p) => `${p.name} ${p.category} ${p.tagline}`.toLowerCase().includes(term)).slice(0, 8)
  }, [q])

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-[60] overflow-y-auto bg-white"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.7, ease: EASE }}
          onAnimationComplete={() => inputRef.current?.focus()}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
        >
          <div className="container-site py-6 md:py-10">
            <div className="flex justify-end">
              <button type="button" onClick={close} className="grid size-11 place-items-center rounded-pill bg-surface-shade hover:bg-brand-100" aria-label="Close search">
                <XmarkOutline24 />
              </button>
            </div>
            <form
              role="search"
              className="mt-6 flex items-center gap-4 border-b-2 border-brand-900 pb-4"
              onSubmit={(e) => { e.preventDefault(); close(); navigate(`/shop?q=${encodeURIComponent(q.trim().slice(0, 60))}`) }}
            >
              <MagnifierOutline24 className="size-7 shrink-0 md:size-9" strokeWidth={1.5} />
              <label htmlFor="search-input" className="sr-only">Search products</label>
              <input
                ref={inputRef}
                id="search-input"
                type="search"
                maxLength={60}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search lipstick, serum, foundation…"
                className="w-full bg-transparent text-[26px] font-medium tracking-[-1px] outline-none placeholder:text-brand-300 md:text-headline-lg"
              />
            </form>
            <p className="mt-8 mb-5 t-eyebrow">{q.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Popular right now'}</p>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {results.map((p, i) => (
                <motion.li key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.5, ease: EASE }}>
                  <Link to={`/product/${p.id}`} onClick={close} className="group block">
                    <div className="aspect-[4/5] overflow-hidden bg-surface-50">
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                    <p className="mt-3 t-title-product leading-tight">{p.name}</p>
                    <p className="mt-1 text-[15px] text-ink-muted">{formatPrice(p.price)}</p>
                  </Link>
                </motion.li>
              ))}
            </ul>
            {q.trim() && results.length === 0 && <p className="t-body-lg text-text-muted">No products match “{q}”. Try “serum” or “lipstick”.</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toasts() {
  const { toasts } = useShop()
  return (
    <div className="pointer-events-none fixed top-4 left-1/2 z-[70] sm:top-auto sm:bottom-6 flex w-[calc(100%-32px)] max-w-sm -translate-x-1/2 flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="flex items-center gap-3 bg-brand-900 px-5 py-4 text-[15px] text-white shadow-xl"
          >
            <CircleCheckOutline24 className="size-5 shrink-0" strokeWidth={1.5} />
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

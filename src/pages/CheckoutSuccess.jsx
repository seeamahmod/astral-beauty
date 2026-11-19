import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { formatPrice } from '../data/catalog.js'
import { useDocumentTitle } from '../lib/utils.js'
import { EASE } from '../components/motion.jsx'

function readReceipt() {
  try {
    const r = JSON.parse(sessionStorage.getItem('astra:receipt') || 'null')
    return r && typeof r === 'object' ? r : null
  } catch {
    return null
  }
}

export default function CheckoutSuccess() {
  useDocumentTitle('Thank You')
  const [params] = useSearchParams()
  const { clearCart } = useShop()
  const [receipt] = useState(readReceipt)
  const provider = params.get('provider')

  useEffect(() => {
    // Stripe redirects back here after a successful payment; empty the bag once.
    if (provider === 'stripe' || provider === 'paypal') clearCart()
    try { sessionStorage.removeItem('astra:receipt') } catch { /* ignore */ }
  }, [provider, clearCart])

  const orderNo = (receipt?.id || params.get('session_id') || '').slice(-10).toUpperCase()

  return (
    <section className="flex min-h-[75vh] items-center bg-brand-100 py-20">
      <div className="container-site flex flex-col items-center text-center">
        <motion.svg width="96" height="96" viewBox="0 0 96 96" initial="hidden" animate="show" aria-hidden="true">
          <motion.circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="2" variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1, ease: EASE } } }} />
          <motion.path d="M30 50 L43 62 L67 36" fill="none" stroke="currentColor" strokeWidth="3" variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.6, delay: 0.8, ease: EASE } } }} />
        </motion.svg>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.9, ease: EASE }} className="mt-8 t-display-md">
          Thank You For Your Order
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.9, ease: EASE }} className="mt-6 flex max-w-xl flex-col items-center gap-3">
          <p className="t-paragraph-sm text-text-muted">
            Your payment{receipt?.provider ? ` via ${receipt.provider}` : ''} was successful. {receipt?.email ? `A confirmation is on its way to ${receipt.email}.` : 'A confirmation email is on its way.'}
          </p>
          {orderNo && <p className="t-caption">Order reference #{orderNo}</p>}
          {receipt?.total ? <p className="t-title-card">{formatPrice(receipt.total)}</p> : null}
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/shop" className="btn-dark">Continue Shopping</Link>
          <Link to="/blog" className="btn-outline">Read The Journal</Link>
        </motion.div>
      </div>
    </section>
  )
}

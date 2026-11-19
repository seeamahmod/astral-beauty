import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { formatPrice } from '../data/catalog.js'
import { postJson, useDocumentTitle } from '../lib/utils.js'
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
    if (['stripe', 'paypal', 'bkash', 'bank', 'cod'].includes(provider)) clearCart()
    try { sessionStorage.removeItem('astra:receipt') } catch { /* ignore */ }
    // Stripe: verify the session on the server, which marks the order paid and sends the email.
    const sessionId = params.get('session_id')
    if (provider === 'stripe' && sessionId) postJson('/api/confirm', { provider: 'stripe', sessionId })
  }, [provider, clearCart, params])

  const orderNo = (receipt?.ref || params.get('ref') || '').toUpperCase()
  const trackHref = `/track?ref=${encodeURIComponent(orderNo)}${receipt?.email ? `&email=${encodeURIComponent(receipt.email)}` : ''}`
  const method = receipt?.method || provider
  const message =
    method === 'cod'
      ? 'Your order is confirmed. Please have the exact amount ready — you’ll pay the courier in cash on delivery.'
      : method === 'bank'
        ? receipt?.bank
          ? 'Your order is reserved. Please transfer the total to the account below using your order reference — we’ll ship as soon as it arrives.'
          : 'Your order is reserved. We’ve emailed our bank details — please use your order reference when you transfer.'
        : receipt?.method === 'bkash'
          ? 'Thanks! We’re verifying your bKash transaction and will confirm by email shortly.'
          : `Your payment${receipt?.provider ? ` via ${receipt.provider}` : ''} was successful.`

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
            {message} {receipt?.email ? `A confirmation is on its way to ${receipt.email}.` : 'A confirmation email is on its way.'}
          </p>
          {orderNo && <p className="t-title-card tracking-wide">Order number <span className="tabular-nums">{orderNo}</span></p>}
          {orderNo && <p className="text-[15px] text-text-muted">We’ve emailed your confirmation and receipt. Keep your order number to track your delivery.</p>}
          {receipt?.total ? <p className="t-title-card">{formatPrice(receipt.total)}</p> : null}
          {method === 'bank' && receipt?.bank && (
            <dl className="mt-4 grid gap-x-8 gap-y-2 bg-white p-6 text-left text-[15px] sm:grid-cols-2">
              {[['Bank', receipt.bank.bankName], ['Account name', receipt.bank.accountName], ['Account number', receipt.bank.accountNumber], ['Branch', receipt.bank.branch], ['SWIFT', receipt.bank.swift], ['Routing', receipt.bank.routing], ['Reference', orderNo]]
                .filter(([, v]) => v).map(([k, v]) => (<div key={k}><dt className="text-text-muted">{k}</dt><dd className="font-medium break-all">{v}</dd></div>))}
            </dl>
          )}
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-10 flex flex-wrap justify-center gap-3">
          {orderNo && <Link to={trackHref} className="btn-dark">Track your order</Link>}
          <Link to="/shop" className={orderNo ? 'btn-outline' : 'btn-dark'}>Continue shopping</Link>
        </motion.div>
      </div>
    </section>
  )
}

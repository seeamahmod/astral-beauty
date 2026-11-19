import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { formatPrice, shippingText } from '../data/catalog.js'
import { useDocumentTitle } from '../lib/utils.js'
import { EASE } from '../components/motion.jsx'
import { RECEIPT_KEY } from './Checkout.jsx'
import { regionName } from '../data/regions.js'
import { DownloadOutline24 } from '../components/icons'

const COUNTRY = { BD: 'Bangladesh', US: 'United States', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia', IN: 'India', AE: 'United Arab Emirates', SA: 'Saudi Arabia', SG: 'Singapore', MY: 'Malaysia', DE: 'Germany', FR: 'France', IT: 'Italy', ES: 'Spain', NL: 'Netherlands', SE: 'Sweden', IE: 'Ireland', JP: 'Japan', NZ: 'New Zealand' }

// The receipt stays for this browser tab, so a refresh still shows it.
function readReceipt() {
  try {
    const r = JSON.parse(sessionStorage.getItem(RECEIPT_KEY) || 'null')
    return r && typeof r === 'object' && typeof r.ref === 'string' && Array.isArray(r.items) ? r : null
  } catch {
    return null
  }
}

const fmtDate = (iso) => new Date(iso).toLocaleString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export default function CheckoutSuccess() {
  useDocumentTitle('Thank You')
  const [r] = useState(readReceipt)
  const receiptRef = useRef(null)
  const [busy, setBusy] = useState('')

  // Renders the receipt card to an image in the browser; the libraries load only when needed.
  async function download(kind) {
    const node = receiptRef.current
    if (!node || busy) return
    setBusy(kind)
    try {
      const { toPng } = await import('html-to-image')
      const png = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true })
      const name = `Astral-receipt-${r.ref}`
      if (kind === 'png') {
        const a = document.createElement('a')
        a.href = png
        a.download = `${name}.png`
        a.click()
      } else {
        const { jsPDF } = await import('jspdf')
        const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
        const pageW = pdf.internal.pageSize.getWidth()
        const pageH = pdf.internal.pageSize.getHeight()
        const margin = 36
        const w = pageW - margin * 2
        const h = (node.offsetHeight / node.offsetWidth) * w
        const scale = Math.min(1, (pageH - margin * 2) / h)
        pdf.addImage(png, 'PNG', margin + (w - w * scale) / 2, margin, w * scale, h * scale)
        pdf.save(`${name}.pdf`)
      }
    } catch {
      window.alert('Sorry, the receipt couldn’t be downloaded. Please try again.')
    } finally {
      setBusy('')
    }
  }

  if (!r) {
    return (
      <section className="flex min-h-[70vh] items-center bg-brand-100 py-20">
        <div className="container-site flex flex-col items-center gap-6 text-center">
          <h1 className="t-display-md">Thank You</h1>
          <p className="max-w-lg t-paragraph-sm text-text-muted">Your receipt is no longer available in this tab. You can still follow your order with your order number and email.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/track" className="btn-dark">Track an order</Link>
            <Link to="/shop" className="btn-outline">Continue shopping</Link>
          </div>
        </div>
      </section>
    )
  }

  const cod = r.method === 'cod'
  const ship = r.ship_to || {}
  const trackHref = `/track?ref=${encodeURIComponent(r.ref)}&email=${encodeURIComponent(r.email || '')}`

  return (
    <section className="bg-brand-100 py-14 md:py-20">
      <div className="container-site flex flex-col items-center">
        <motion.svg width="80" height="80" viewBox="0 0 96 96" initial="hidden" animate="show" aria-hidden="true" className="print:hidden">
          <motion.circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="2" variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1, ease: EASE } } }} />
          <motion.path d="M30 50 L43 62 L67 36" fill="none" stroke="currentColor" strokeWidth="3" variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.6, delay: 0.8, ease: EASE } } }} />
        </motion.svg>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9, ease: EASE }} className="mt-6 text-center t-display-md">
          Thank You For Your Order
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-4 max-w-xl text-center t-paragraph-sm text-text-muted">
          {cod ? 'Your order is confirmed. Please have the exact amount ready to pay the courier in cash.' : 'Your payment was successful and your order is confirmed.'} Keep your order number to track your delivery.
        </motion.p>

        {/* Receipt */}
        <motion.article
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.9, ease: EASE }}
          ref={receiptRef}
          className="mt-10 w-full max-w-[760px] bg-white p-6 sm:p-10" aria-label="Order receipt"
        >
          <p className="mb-6 flex items-baseline justify-between gap-4 border-b border-brand-100 pb-4"><span className="text-[24px] leading-none font-medium tracking-[-0.03em] text-brand-900">Astrál</span><span className="text-[13px] text-text-muted">Astrál Beauty · help@astralbeauty.com</span></p>
          <header className="flex flex-wrap items-start justify-between gap-6 border-b border-brand-100 pb-6">
            <div>
              <p className="t-caption text-text-muted">Order number</p>
              <p className="mt-2 t-headline-sm tabular-nums">{r.ref}</p>
            </div>
            <div className="text-right text-[15px]">
              <p className="text-text-muted">Placed</p>
              <p className="mt-1 font-medium">{fmtDate(r.created_at)}</p>
            </div>
          </header>

          <table className="mt-6 w-full text-[15px]">
            <caption className="sr-only">Items in this order</caption>
            <thead>
              <tr className="text-left text-text-muted">
                <th scope="col" className="pb-3 font-normal">Item</th>
                <th scope="col" className="pb-3 text-center font-normal">Qty</th>
                <th scope="col" className="hidden pb-3 text-right font-normal sm:table-cell">Price</th>
                <th scope="col" className="pb-3 text-right font-normal">Total</th>
              </tr>
            </thead>
            <tbody>
              {r.items.map((it) => (
                <tr key={it.id} className="border-t border-brand-100 align-top">
                  <td className="py-3 pr-3">
                    <Link to={`/product/${it.id}`} className="font-medium">{it.name}</Link>
                    {it.shade && <span className="block text-[14px] text-text-muted">{it.shade}</span>}
                  </td>
                  <td className="py-3 text-center tabular-nums">{it.qty}</td>
                  <td className="hidden py-3 text-right tabular-nums sm:table-cell">{formatPrice(it.unit)}</td>
                  <td className="py-3 text-right tabular-nums">{formatPrice(it.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="mt-4 ml-auto flex max-w-[300px] flex-col gap-2 border-t border-brand-100 pt-4 text-[15px]">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(r.subtotal)}</dd></div>
            {r.discount > 0 && <div className="flex justify-between text-success"><dt>Discount ({r.coupon})</dt><dd className="tabular-nums">−{formatPrice(r.discount)}</dd></div>}
            <div className="flex justify-between text-text-muted"><dt>Shipping</dt><dd className="tabular-nums">{shippingText(r.shipping, r.ship_to?.country)}</dd></div>
            <div className="flex justify-between text-text-muted"><dt>Taxes</dt><dd>Included</dd></div>
            <div className="mt-2 flex justify-between border-t border-brand-200 pt-3 text-[20px] font-medium"><dt>{cod ? 'Due on delivery' : 'Total paid'}</dt><dd className="tabular-nums">{formatPrice(r.total)}</dd></div>
          </dl>

          <div className="mt-8 grid gap-6 border-t border-brand-100 pt-6 text-[15px] sm:grid-cols-3">
            <div>
              <p className="text-text-muted">Payment</p>
              <p className="mt-1 font-medium">{r.methodTitle || r.method}</p>
              {r.last4 && <p className="text-text-muted tabular-nums">ending in {r.last4}</p>}
              <p className="text-text-muted">{cod ? 'Pay on delivery' : 'Paid'}</p>
            </div>
            <div>
              <p className="text-text-muted">Ship to</p>
              <p className="mt-1 font-medium">{ship.name}</p>
              <p className="text-text-muted">{ship.line1}</p>
              <p className="text-text-muted">{[ship.city, regionName(ship.country, ship.state), ship.postal].filter(Boolean).join(', ')}</p>
              <p className="text-text-muted">{COUNTRY[ship.country] || ship.country}</p>
            </div>
            <div>
              <p className="text-text-muted">Contact</p>
              <p className="mt-1 font-medium break-all">{r.email}</p>
              <p className="text-text-muted">{ship.phone}</p>
            </div>
          </div>
        </motion.article>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to={trackHref} className="btn-dark normal-case">Track your order</Link>
          <button type="button" className="btn-outline normal-case" onClick={() => download('pdf')} disabled={!!busy}>
            <DownloadOutline24 className="size-5" strokeWidth={1.5} /> {busy === 'pdf' ? 'Preparing PDF…' : 'Download PDF'}
          </button>
          <button type="button" className="btn-outline normal-case" onClick={() => download('png')} disabled={!!busy}>
            <DownloadOutline24 className="size-5" strokeWidth={1.5} /> {busy === 'png' ? 'Preparing image…' : 'Download PNG'}
          </button>
          <Link to="/shop" className="btn-soft normal-case">Continue shopping</Link>
        </div>
      </div>
    </section>
  )
}

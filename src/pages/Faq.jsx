import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../lib/utils.js'
import { SplitHero } from '../components/PageHero.jsx'
import { Reveal } from '../components/motion.jsx'
import { Accordion } from './Product.jsx'
import faqImg from '../assets/inner/faq.webp'

const FAQ = {
  Orders: [
    ['How long does delivery take?', 'Orders ship within 24 hours on business days. Delivery takes 3–7 business days worldwide, and you’ll receive a tracking link by email.'],
    ['Do you ship internationally?', 'Yes. We ship from Bangladesh to customers worldwide. In Bangladesh delivery is ৳70 inside Dhaka and ৳120 outside Dhaka; international shipping starts at $12.95 and is shown at checkout once you choose your country. Orders over $500 ship free everywhere. Import duties may apply in some countries.'],
    ['Can I change or cancel my order?', 'We can change or cancel an order within one hour of purchase. Contact us right away with your order reference.'],
  ],
  Payments: [
    ['Which payment methods do you accept?', 'We accept credit and debit cards, Google Pay, Apple Pay, PayPal, bKash, bank transfer and cash on delivery.'],
    ['Is my payment information secure?', 'Yes. Every page is served over encrypted HTTPS, and we never store full card or account numbers, PINs or security codes. Only the last four digits are kept for your receipt.'],
    ['Which currency will I be charged in?', 'All prices are in US dollars. Your bank or payment provider converts the amount to your local currency at their exchange rate.'],
  ],
  Products: [
    ['Are your products cruelty-free?', 'Always. We never test on animals and neither do our suppliers. 96% of our range is also fully vegan.'],
    ['How do I find my foundation shade?', 'Send us a natural-light selfie through our contact form and a beauty advisor will recommend your best match within one business day.'],
    ['Are your products safe for sensitive skin?', 'All formulas are dermatologist-tested and free from synthetic fragrance, parabens and sulphates. We still recommend a patch test before first use.'],
  ],
  Returns: [
    ['What is your return policy?', 'Unopened products can be returned within 14 days for a full refund. If a product doesn’t suit your skin, contact us — we’ll make it right.'],
    ['How long do refunds take?', 'Refunds are issued to your original payment method within 5 business days of receiving your return.'],
  ],
}

export default function Faq() {
  useDocumentTitle('Frequently Asked Questions')
  const [tab, setTab] = useState('Orders')
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return FAQ[tab]
    return Object.values(FAQ).flat().filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(t))
  }, [q, tab])

  return (
    <>
      <SplitHero tall
        image={faqImg}
        alt="Woman applying moisturiser from a small jar"
        eyebrow="Help centre"
        title="Frequently Asked Questions"
        text="Everything you need to know about orders, payments, products and returns."
        crumbs={[['FAQ']]}
      >
        <label className="mt-2 block max-w-md">
          <span className="sr-only">Search questions</span>
          <input type="search" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" className="field" />
        </label>
      </SplitHero>
      <section className="bg-white section-y">
        <div className="container-site grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-20">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:flex-col" role="tablist" aria-label="FAQ topics">
            {Object.keys(FAQ).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={!q && tab === t}
                onClick={() => { setTab(t); setQ('') }}
                className={`h-12 shrink-0 px-5 text-left text-[16px] font-medium transition-colors ${!q && tab === t ? 'bg-brand-900 text-white' : 'bg-surface-50 hover:bg-brand-100'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div>
            {results.length ? <Accordion key={q + tab} items={results} /> : <p className="t-body-lg text-text-muted">No answers match “{q}”.</p>}
            <Reveal className="mt-12 flex flex-col items-start gap-4 bg-surface-50 p-8">
              <p className="t-title-card">Still have a question?</p>
              <p className="t-body-md text-text-muted">Our beauty advisors are here to help, Monday to Saturday.</p>
              <Link to="/contact" className="btn-soft">Contact us</Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}

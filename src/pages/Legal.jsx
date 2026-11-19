import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../lib/utils.js'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { Reveal, SplitWords } from '../components/motion.jsx'

const UPDATED = 'November 1, 2026'

const PAGES = {
  privacy: {
    title: 'Privacy policy',
    sections: [
      ['What we collect', ['When you place an order we collect your name, email, phone, shipping address and order contents to fulfil and track it. We never receive or store full card or account numbers, PINs or security codes; only the last four digits are kept for your receipt.']],
      ['Contact and newsletter', ['If you contact us or join our newsletter, we store your name, email and message only to reply to you or send the updates you asked for. You can unsubscribe at any time from any email.']],
      ['Cookies and storage', ['We do not use advertising or tracking cookies. Your bag and wishlist are saved in your own browser’s local storage so they persist between visits; they never leave your device until you check out.']],
      ['Your rights', ['You may request access to, correction of, or deletion of your personal data at any time by emailing help@astralbeauty.com. We respond within 30 days.']],
      ['Security', ['All traffic is encrypted with HTTPS and protected by strict security headers, including a Content Security Policy. Access to customer data is limited to the team members who need it to fulfil orders.']],
    ],
  },
  terms: {
    title: 'Terms & conditions',
    sections: [
      ['Using this site', ['By using astralbeauty.com you agree to these terms. Content on this site is provided for general information and may change without notice.']],
      ['Orders and pricing', ['All prices are in US dollars and include applicable discounts. Prices are verified on our servers at checkout. We reserve the right to cancel orders affected by obvious pricing errors and will refund you in full.']],
      ['Payments', ['We accept cards, Google Pay, Apple Pay, PayPal, bKash, bank transfer and cash on delivery. Your order is confirmed as soon as you place it, and your receipt is shown straight away.']],
      ['Product use', ['Please read ingredient lists before use and perform a patch test. Discontinue use if irritation occurs. Our products are for external use only.']],
      ['Liability', ['To the extent permitted by law, our liability for any claim is limited to the value of the order in question.']],
    ],
  },
  shipping: {
    title: 'Shipping & returns',
    sections: [
      ['Shipping', ['Orders ship within 24 hours on business days from our studio.', 'Bangladesh: ৳70 inside Dhaka (1–2 days) and ৳120 outside Dhaka (2–4 days).', 'International: $12.95 to India, $17.95 to the rest of Asia and the Middle East, $24.95 to Europe, and $29.95 to the Americas and Oceania (5–14 days).', 'Orders over $500 ship free to every country.', 'Delivery times are business days after dispatch. Track your parcel any time on our order tracking page with your order number and email.']],
      ['Returns', ['Unopened products may be returned within 14 days of delivery for a full refund.', 'If an opened product doesn’t suit your skin, contact us within 14 days — we’ll offer an exchange or store credit.']],
      ['Refunds', ['Refunds are issued to your original payment method within 5 business days of receiving your return.']],
      ['Damaged items', ['If anything arrives damaged, email a photo to help@astralbeauty.com within 7 days and we’ll send a replacement at no cost.']],
    ],
  },
  license: {
    title: 'License',
    sections: [
      ['Website code', ['The source code of this website is released under the MIT License. Copyright (c) 2026 Seeam Ahmod.']],
      ['Photography', ['Home-page photography is part of the Astrál design. Inner-page photography is used under the Unsplash License, which allows free commercial and non-commercial use.']],
      ['Icons and type', ['Icons are from the Nucleo icon library, used under the Nucleo license. The typeface is Inter Tight, licensed under the SIL Open Font License 1.1.']],
      ['Trademarks', ['“Astrál” and the Astrál wordmark are used for demonstration purposes in this project.']],
    ],
  },
}

export default function Legal({ page }) {
  const data = PAGES[page]
  useDocumentTitle(data.title)
  return (
    <section className="bg-white pt-10 pb-16 md:pt-14 md:pb-24">
      <div className="container-site">
        <Breadcrumbs items={[[data.title]]} />
        <SplitWords as="h1" inView={false} text={data.title} className="mt-6 t-display-md" />
        <p className="mt-4 text-[15px] text-text-muted">Last updated {UPDATED}</p>
        <div className="mt-12 grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-20">
          <nav aria-label="Legal pages" className="flex flex-wrap gap-2 lg:sticky lg:top-28 lg:flex-col lg:self-start">
            {Object.entries(PAGES).map(([key, p]) => (
              <Link key={key} to={`/${key}`} className={`px-4 py-3 text-[15px] font-medium ${key === page ? 'bg-brand-900 text-white' : 'bg-surface-50 hover:bg-brand-100'}`}>{p.title}</Link>
            ))}
          </nav>
          <div className="prose-astra max-w-[760px]">
            {data.sections.map(([h, paras]) => (
              <Reveal key={h} amount={0.2}>
                <h2>{h}</h2>
                {paras.map((t) => <p key={t}>{t}</p>)}
              </Reveal>
            ))}
            <p>Questions? <Link to="/contact">Contact our team</Link>.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

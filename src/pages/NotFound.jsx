import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDocumentTitle } from '../lib/utils.js'
import { CATEGORIES } from '../data/products.js'
import { EASE, SplitWords } from '../components/motion.jsx'
import { ArrowUpRightOutline24, MagnifierOutline24 } from '../components/icons'

const rise = (delay) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.9, ease: EASE } })

/** 404 in the language of the home hero: blush ground, centred display type and a giant bleeding wordmark. */
export default function NotFound() {
  useDocumentTitle('Page not found')
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const search = (e) => {
    e.preventDefault()
    const term = q.trim().slice(0, 60)
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop')
  }
  const links = [...CATEGORIES.map((c) => [c.name, `/shop?category=${c.id}`]), ['Track an order', '/track'], ['Contact us', '/contact']]

  return (
    <section className="relative flex min-h-[calc(100svh-108px)] flex-col overflow-hidden bg-brand-100">
      <div className="container-site relative z-10 flex flex-1 flex-col items-center pt-16 pb-10 text-center md:pt-24">
        <motion.p {...rise(0)} className="t-eyebrow text-brand-900">Error 404</motion.p>
        <SplitWords as="h1" inView={false} delay={0.1} text="This Page Took A Beauty Nap" className="mt-5 max-w-[900px] t-display-md text-balance text-brand-900" />
        <motion.p {...rise(0.35)} className="mt-6 max-w-[460px] t-paragraph-sm text-text-muted">
          The page you’re looking for doesn’t exist or has moved. Search our collection or head back to somewhere lovely.
        </motion.p>

        <motion.form {...rise(0.45)} onSubmit={search} role="search" className="mt-10 flex w-full max-w-[520px]">
          <label htmlFor="nf-search" className="sr-only">Search products</label>
          <span className="relative flex-1">
            <MagnifierOutline24 className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-text-muted" strokeWidth={1.5} />
            <input id="nf-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Search lipstick, serum, brushes…" className="field pl-13" />
          </span>
          <button type="submit" className="btn-dark h-14 shrink-0 normal-case">Search</button>
        </motion.form>

        <motion.div {...rise(0.55)} className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-outline group normal-case">
            Back to home
            <ArrowUpRightOutline24 className="size-[18px] transition-transform duration-500 group-hover:rotate-45" />
          </Link>
          <Link to="/shop" className="btn-soft normal-case">Shop all products</Link>
        </motion.div>

        <motion.nav {...rise(0.65)} aria-label="Popular pages" className="mt-10">
          <p className="text-[14px] text-text-muted">Popular right now</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map(([label, to]) => (
              <li key={to}><Link to={to} className="text-[16px] font-medium text-brand-900"><span className="link-underline">{label}</span></Link></li>
            ))}
          </ul>
        </motion.nav>
      </div>

      {/* Giant wordmark, set like the home hero's "Astrál": rises letter by letter and bleeds off the bottom */}
      <div aria-hidden="true" className="pointer-events-none relative -mb-[0.22em] flex justify-center overflow-hidden text-[min(46vw,620px)] leading-[0.82] font-normal tracking-[-0.05em] text-brand-900 select-none">
        {'404'.split('').map((ch, i) => (
          <motion.span key={i} className="inline-block" initial={{ y: '100%' }} animate={{ y: '0%' }} transition={{ duration: 1.3, ease: EASE, delay: 0.2 + i * 0.08 }}>
            {ch}
          </motion.span>
        ))}
      </div>
    </section>
  )
}

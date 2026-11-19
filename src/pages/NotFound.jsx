import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDocumentTitle } from '../lib/utils.js'
import { BESTSELLERS, CATEGORIES } from '../data/products.js'
import ProductCard from '../components/ProductCard.jsx'
import { EASE, Parallax, Reveal, SplitWords } from '../components/motion.jsx'
import { ArrowUpRightOutline24, MagnifierOutline24 } from '../components/icons'
import img from '../assets/inner/notfound.webp'
import zeroImg from '../assets/inner/p-gold-elixir-serum.webp'

const rise = (delay) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.9, ease: EASE } })

export default function NotFound() {
  useDocumentTitle('Page not found')
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const search = (e) => {
    e.preventDefault()
    const term = q.trim().slice(0, 60)
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop')
  }

  return (
    <>
      <section className="relative overflow-hidden bg-brand-100 pt-14 pb-16 md:pt-20 md:pb-24">
        <div className="container-site relative grid items-center gap-12 lg:grid-cols-[1fr_440px] lg:gap-16">
          <div className="flex flex-col items-start">
            {/* 404 with the zero as a photo window */}
            <h1 className="sr-only">Page not found (404)</h1>
            <div aria-hidden="true" className="flex items-center text-[min(34vw,260px)] leading-[0.8] font-medium tracking-[-0.05em] text-brand-900">
              <span className="overflow-hidden pb-[0.04em]"><motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 1.1, ease: EASE }}>4</motion.span></span>
              <motion.span
                className="mx-[0.04em] inline-block h-[0.74em] w-[0.56em] overflow-hidden rounded-full"
                initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}
              >
                <img src={zeroImg} alt="" className="h-full w-full object-cover" />
              </motion.span>
              <span className="overflow-hidden pb-[0.04em]"><motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.1, duration: 1.1, ease: EASE }}>4</motion.span></span>
            </div>

            <SplitWords as="p" inView={false} delay={0.3} text="This Page Took A Beauty Nap" className="mt-8 t-display-md" />
            <motion.p {...rise(0.5)} className="mt-5 max-w-lg t-paragraph-sm text-text-muted">
              The page you’re looking for doesn’t exist or has moved. Try a search, or pick up where most people do.
            </motion.p>

            <motion.form {...rise(0.6)} onSubmit={search} role="search" className="mt-8 flex w-full max-w-lg">
              <label htmlFor="nf-search" className="sr-only">Search products</label>
              <span className="relative flex-1">
                <MagnifierOutline24 className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-text-muted" strokeWidth={1.5} />
                <input id="nf-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Search lipstick, serum, brushes…" className="field pl-13" />
              </span>
              <button type="submit" className="btn-dark h-14 shrink-0 normal-case">Search</button>
            </motion.form>

            <motion.ul {...rise(0.7)} className="mt-6 flex flex-wrap gap-2" aria-label="Popular destinations">
              {[['All products', '/shop'], ...CATEGORIES.map((c) => [c.name, `/shop?category=${c.id}`]), ['Track an order', '/track'], ['Contact us', '/contact']].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="group inline-flex h-10 items-center gap-1.5 bg-white px-4 text-[15px] transition-colors hover:bg-brand-900 hover:text-white">
                    {label}
                    <ArrowUpRightOutline24 className="size-4 transition-transform duration-300 group-hover:rotate-45" strokeWidth={1.5} />
                  </Link>
                </li>
              ))}
            </motion.ul>

            <motion.div {...rise(0.8)} className="mt-10">
              <Link to="/" className="btn-outline normal-case">Back to home</Link>
            </motion.div>
          </div>

          <Parallax speed={0.1} className="hidden h-[560px] overflow-hidden lg:block">
            <motion.img
              src={img} alt="" className="h-full w-full object-cover"
              initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} transition={{ delay: 0.2, duration: 1.3, ease: EASE }}
            />
          </Parallax>
        </div>
      </section>

      <section className="bg-white section-y">
        <div className="container-site">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4">
              <Reveal as="p" className="t-eyebrow">While you’re here</Reveal>
              <SplitWords text="Our Bestsellers" className="t-headline-lg" />
            </div>
            <Reveal><Link to="/shop" className="btn-outline normal-case">Shop all products</Link></Reveal>
          </div>
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {BESTSELLERS.slice(0, 3).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>
    </>
  )
}

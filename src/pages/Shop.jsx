import { useMemo, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { PRODUCTS, CATEGORIES } from '../data/products.js'
import { useDocumentTitle } from '../lib/utils.js'
import ProductCard from '../components/ProductCard.jsx'
import Dropdown from '../components/Dropdown.jsx'
import { BannerHero } from '../components/PageHero.jsx'
import { EASE, ParallaxImage, Reveal, SplitWords } from '../components/motion.jsx'
import { ArrowLeftOutline24, ArrowRightOutline24, MagnifierOutline24, XmarkOutline24 } from '../components/icons'
import heroImg from '../assets/inner/shop-hero.webp'
import ritualImg from '../assets/inner/shop-ritual.webp'

const PAGE_SIZE = 12

const SORTS = {
  featured: ['Featured', (a, b) => Number(!!b.bestseller) - Number(!!a.bestseller)],
  'price-asc': ['Price: Low to High', (a, b) => a.price - b.price],
  'price-desc': ['Price: High to Low', (a, b) => b.price - a.price],
  rating: ['Top rated', (a, b) => b.rating - a.rating],
  name: ['Name A–Z', (a, b) => a.name.localeCompare(b.name)],
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = CATEGORIES.some((c) => c.id === params.get('category')) ? params.get('category') : 'all'
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured'
  const q = (params.get('q') || '').slice(0, 60)
  const catName = CATEGORIES.find((c) => c.id === category)?.name
  useDocumentTitle(catName ? `Shop ${catName}` : 'Shop all products')

  const gridRef = useRef(null)
  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all' || (key === 'sort' && value === 'featured') || (key === 'page' && value === 1)) next.delete(key)
    else next.set(key, value)
    if (key !== 'page') next.delete('page') // new filter, sort or search starts again on page 1
    setParams(next, { replace: key !== 'page', preventScrollReset: true })
  }

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return PRODUCTS.filter((p) => category === 'all' || p.category === category)
      .filter((p) => !term || `${p.name} ${p.tagline} ${p.category}`.toLowerCase().includes(term))
      .sort(SORTS[sort][1])
  }, [category, sort, q])

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const start = (page - 1) * PAGE_SIZE
  const items = list.slice(start, start + PAGE_SIZE)
  const goTo = (n) => {
    update('page', n)
    const top = gridRef.current?.getBoundingClientRect().top
    if (top !== undefined) window.scrollTo({ top: window.scrollY + top - 180, behavior: 'smooth' })
  }

  return (
    <>
      <BannerHero
        image={heroImg}
        alt="Minimal cream podiums bathed in warm light"
        eyebrow="The Astrál collection"
        title={catName ? `Shop ${catName}` : 'Shop all products'}
        text="Expert-formulated makeup and skincare, crafted with clean ingredients and made to enhance your natural beauty."
        crumbs={[['Shop']]}
      />

      <section className="bg-surface-50 pt-10 pb-16 md:pb-24 xl:pb-section-y">
        <div className="container-site">
          {/* Filters */}
          <div className="sticky top-[var(--header-offset,64px)] z-30 ml-[calc(50%-50vw)] w-screen border-b border-brand-100 bg-surface-50 transition-[top] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]">
          <div className="container-site flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
            <LayoutGroup>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by category">
                {[{ id: 'all', name: 'All' }, ...CATEGORIES].map((c) => {
                  const active = category === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => update('category', c.id)}
                      className={`relative h-11 shrink-0 px-5 text-[15px] font-medium uppercase transition-colors ${active ? 'text-white' : 'text-brand-900 hover:bg-brand-100'}`}
                    >
                      {active && <motion.span layoutId="cat-pill" className="absolute inset-0 bg-brand-900" transition={{ duration: 0.5, ease: EASE }} />}
                      <span className="relative">{c.name}</span>
                    </button>
                  )
                })}
              </div>
            </LayoutGroup>
            <div className="flex gap-3">
              <label className="relative flex-1 lg:w-64 lg:flex-none">
                <span className="sr-only">Search products</span>
                <MagnifierOutline24 className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-text-muted" strokeWidth={1.5} />
                <input
                  type="search"
                  value={q}
                  maxLength={60}
                  onChange={(e) => update('q', e.target.value)}
                  placeholder="Search"
                  className="h-11 w-full border border-brand-200 bg-white pr-10 pl-11 text-[15px] outline-none focus:border-brand-900"
                />
                {q && (
                  <button type="button" onClick={() => update('q', '')} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center" aria-label="Clear search">
                    <XmarkOutline24 className="size-4" />
                  </button>
                )}
              </label>
              <Dropdown
                label="Sort products"
                value={sort}
                onChange={(v) => update('sort', v)}
                options={Object.entries(SORTS).map(([k, [label]]) => ({ value: k, label }))}
                className="w-48 shrink-0"
              />
            </div>
          </div>
          </div>

          <p ref={gridRef} className="mt-6 mb-8 text-[15px] text-text-muted" aria-live="polite">
            {list.length > PAGE_SIZE ? `Showing ${items.length === 1 ? start + 1 : `${start + 1}–${start + items.length}`} of ${list.length} products` : `Showing ${list.length} product${list.length === 1 ? '' : 's'}`}{q ? ` for “${q}”` : ''}
          </p>

          {list.length === 0 ? (
            <div className="flex flex-col items-center gap-6 py-24 text-center">
              <p className="t-headline-sm">No products found</p>
              <p className="t-body-md text-text-muted">Try a different search or browse all categories.</p>
              <button type="button" className="btn-soft" onClick={() => setParams({}, { replace: true })}>Reset filters</button>
            </div>
          ) : (
            <>
              <Grid items={items} pageKey={`${category}-${sort}-${q}-${page}`} />
              {pages > 1 && <Pagination page={page} pages={pages} onChange={goTo} />}
            </>
          )}
        </div>
      </section>

      {list.length > 0 && <RitualBanner />}
    </>
  )
}

function Grid({ items, pageKey }) {
  return (
    <motion.div key={pageKey} layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {items.map((p, i) => (
          <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5, ease: EASE }}>
            <ProductCard product={p} index={i} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

/** 1 … 4 5 [6] 7 8 … 10 — compact page list with previous/next. */
function pageList(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages))
  const sorted = [...set].sort((a, b) => a - b)
  const out = []
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) out.push(n - sorted[i - 1] === 2 ? n - 1 : `gap-${n}`)
    out.push(n)
  })
  return out
}

function Pagination({ page, pages, onChange }) {
  const btn = 'grid h-11 min-w-11 place-items-center px-3 text-[15px] font-medium transition-colors'
  return (
    <nav aria-label="Product pages" className="mt-16 flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={`${btn} gap-2 border border-brand-200 hover:bg-brand-100 disabled:pointer-events-none disabled:opacity-40 sm:flex`} onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">
        <ArrowLeftOutline24 className="size-4" strokeWidth={1.5} /><span className="hidden sm:inline">Previous</span>
      </button>
      {pageList(page, pages).map((n) =>
        typeof n === 'string' ? (
          <span key={n} className="grid h-11 w-6 place-items-center text-text-muted" aria-hidden="true">…</span>
        ) : (
          <button key={n} type="button" onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`}
            className={`${btn} ${n === page ? 'bg-brand-900 text-white' : 'hover:bg-brand-100'}`}>
            {n}
          </button>
        ),
      )}
      <button type="button" className={`${btn} gap-2 border border-brand-200 hover:bg-brand-100 disabled:pointer-events-none disabled:opacity-40 sm:flex`} onClick={() => onChange(page + 1)} disabled={page === pages} aria-label="Next page">
        <span className="hidden sm:inline">Next</span><ArrowRightOutline24 className="size-4" strokeWidth={1.5} />
      </button>
    </nav>
  )
}

function RitualBanner() {
  return (
    <section className="bg-white section-y">
      <div className="container-site grid items-center gap-10 md:grid-cols-2 md:gap-6">
        <ParallaxImage src={ritualImg} alt="Astrál skincare jars arranged on a stone shelf" className="aspect-square w-full" strength={10} />
        <div className="flex flex-col items-start gap-6 bg-surface-50 p-8 md:aspect-square md:justify-center md:p-14">
          <Reveal as="p" className="t-caption">The daily ritual</Reveal>
          <SplitWords text="Build A Routine That Loves You Back" className="t-headline-lg" />
          <Reveal as="p" delay={0.15} className="t-body-md text-text-muted">
            Cleanse, treat and protect in three mindful steps. Pair Velvet Cream Cleanser with Hydra Dew Serum and Radiant Silk Cream for skin that feels calm, plump and luminous.
          </Reveal>
          <Reveal delay={0.25}><Link to="/blog/serum-edit" className="btn-soft">Read the guide</Link></Reveal>
        </div>
      </div>
    </section>
  )
}

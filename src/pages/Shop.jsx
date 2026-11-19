import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { PRODUCTS, CATEGORIES } from '../data/products.js'
import { useDocumentTitle } from '../lib/utils.js'
import ProductCard from '../components/ProductCard.jsx'
import { BannerHero } from '../components/PageHero.jsx'
import { EASE, ParallaxImage, Reveal, SplitWords } from '../components/motion.jsx'
import { MagnifierOutline24, XmarkOutline24 } from '../components/icons'
import heroImg from '../assets/inner/shop-hero.webp'
import ritualImg from '../assets/inner/shop-ritual.webp'

const SORTS = {
  featured: ['Featured', (a, b) => Number(!!b.bestseller) - Number(!!a.bestseller)],
  'price-asc': ['Price: Low to High', (a, b) => a.price - b.price],
  'price-desc': ['Price: High to Low', (a, b) => b.price - a.price],
  rating: ['Top Rated', (a, b) => b.rating - a.rating],
  name: ['Name A–Z', (a, b) => a.name.localeCompare(b.name)],
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = CATEGORIES.some((c) => c.id === params.get('category')) ? params.get('category') : 'all'
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured'
  const q = (params.get('q') || '').slice(0, 60)
  const catName = CATEGORIES.find((c) => c.id === category)?.name
  useDocumentTitle(catName ? `Shop ${catName}` : 'Shop All Products')

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all' || (key === 'sort' && value === 'featured')) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return PRODUCTS.filter((p) => category === 'all' || p.category === category)
      .filter((p) => !term || `${p.name} ${p.tagline} ${p.category}`.toLowerCase().includes(term))
      .sort(SORTS[sort][1])
  }, [category, sort, q])

  const first = list.slice(0, 6)
  const rest = list.slice(6)

  return (
    <>
      <BannerHero
        image={heroImg}
        alt="Minimal cream podiums bathed in warm light"
        eyebrow="The Astrá Collection"
        title={catName ? `Shop ${catName}` : 'Shop All Products'}
        text="Expert-formulated makeup and skincare, crafted with clean ingredients and made to enhance your natural beauty."
        crumbs={[['Shop']]}
      />

      <section className="bg-surface-50 pt-10 pb-16 md:pb-24 xl:pb-section-y">
        <div className="container-site">
          {/* Filters */}
          <div className="sticky top-16 z-20 -mx-4 flex flex-col gap-4 bg-surface-50/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:top-20 lg:mx-0 lg:flex-row lg:items-center lg:justify-between lg:px-0">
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
              <label className="relative">
                <span className="sr-only">Sort products</span>
                <select
                  value={sort}
                  onChange={(e) => update('sort', e.target.value)}
                  className="h-11 cursor-pointer appearance-none border border-brand-200 bg-white pr-9 pl-4 text-[15px] outline-none focus:border-brand-900"
                >
                  {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[12px]">▾</span>
              </label>
            </div>
          </div>

          <p className="mt-6 mb-8 text-[15px] text-text-muted" aria-live="polite">
            Showing {list.length} product{list.length === 1 ? '' : 's'}{q ? ` for “${q}”` : ''}
          </p>

          {list.length === 0 ? (
            <div className="flex flex-col items-center gap-6 py-24 text-center">
              <p className="t-headline-sm">No products found</p>
              <p className="t-body-md text-text-muted">Try a different search or browse all categories.</p>
              <button type="button" className="btn-soft" onClick={() => setParams({}, { replace: true })}>Reset Filters</button>
            </div>
          ) : (
            <Grid items={first} />
          )}
        </div>
      </section>

      {list.length > 0 && <RitualBanner />}

      {rest.length > 0 && (
        <section className="bg-surface-50 section-y">
          <div className="container-site"><Grid items={rest} /></div>
        </section>
      )}
    </>
  )
}

function Grid({ items }) {
  return (
    <motion.div layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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

function RitualBanner() {
  return (
    <section className="bg-white section-y">
      <div className="container-site grid items-center gap-10 md:grid-cols-2 md:gap-6">
        <ParallaxImage src={ritualImg} alt="Astrá skincare jars arranged on a stone shelf" className="aspect-square w-full" strength={10} />
        <div className="flex flex-col items-start gap-6 bg-surface-50 p-8 md:aspect-square md:justify-center md:p-14">
          <Reveal as="p" className="t-caption">The Daily Ritual</Reveal>
          <SplitWords text="Build A Routine That Loves You Back" className="t-headline-lg" />
          <Reveal as="p" delay={0.15} className="t-body-md text-text-muted">
            Cleanse, treat and protect in three mindful steps. Pair Velvet Cream Cleanser with Hydra Dew Serum and Radiant Silk Cream for skin that feels calm, plump and luminous.
          </Reveal>
          <Reveal delay={0.25}><Link to="/blog/serum-edit" className="btn-soft">Read The Guide</Link></Reveal>
        </div>
      </div>
    </section>
  )
}

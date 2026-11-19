import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { getProduct, PRODUCTS, CATEGORIES } from '../data/products.js'
import { formatPrice, MAX_QTY } from '../data/catalog.js'
import { useShop } from '../context/ShopContext.jsx'
import { useDocumentTitle } from '../lib/utils.js'
import ProductCard from '../components/ProductCard.jsx'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { QtyStepper } from '../components/Overlays.jsx'
import { EASE, Reveal, SplitWords } from '../components/motion.jsx'
import NotFound from './NotFound.jsx'
import { ArrowLeftOutline24, ArrowRightOutline24, HeartGlyph24, HeartOutline24, PlusOutline24, StarGlyph24, StarOutline24, TruckOutline24, ShieldLockOutline24, LeafOutline24 } from '../components/icons'

export default function Product() {
  const { id } = useParams()
  const product = getProduct(id)
  useDocumentTitle(product?.name || 'Product not found')
  if (!product) return <NotFound />
  return <ProductView key={product.id} product={product} />
}

function ProductView({ product }) {
  const { addToCart, toggleWishlist, isWished } = useShop()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 })
  const [active, setActive] = useState(0)
  const many = product.gallery.length > 1
  const go = (d) => many && setActive((a) => (a + d + product.gallery.length) % product.gallery.length)
  const wished = isWished(product.id)
  const cat = CATEGORIES.find((c) => c.id === product.category)
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3)

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ on: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }

  const details = [
    ['Description', product.description],
    ['Key ingredients', product.ingredients],
    ['How to use', product.category === 'skincare' ? 'Apply morning and/or evening to clean skin. Follow with moisturiser and SPF during the day.' : product.category === 'tools' ? 'Sweep in light circular motions. Wash weekly with gentle soap and lay flat to dry.' : 'Apply directly or with a brush, building coverage in thin layers. Remove with Velvet Cream Cleanser.'],
    ['Shipping & returns', 'Delivery in Bangladesh is ৳70 inside Dhaka and ৳120 outside Dhaka. International shipping starts at $12.95, and orders over $500 ship free worldwide. Dispatch within 24 hours. Hassle-free returns within 14 days.'],
  ]

  return (
    <>
      <section className="bg-white pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="container-site">
          <Breadcrumbs items={[['Shop', '/shop'], [cat?.name, `/shop?category=${cat?.id}`], [product.name]]} />
          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start">
              <motion.div
                className="relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-surface-50"
                onPointerMove={onMove}
                onPointerLeave={() => setZoom((z) => ({ ...z, on: false }))}
                onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
                tabIndex={0}
                aria-label={many ? `${product.name} photo ${active + 1} of ${product.gallery.length}` : product.name}
                initial={{ clipPath: 'inset(0 0 100% 0)' }}
                animate={{ clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: 1.2, ease: EASE }}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.img
                    key={active}
                    src={product.gallery[active]}
                    alt={`${product.name}, photo ${active + 1}`}
                    fetchPriority={active === 0 ? 'high' : undefined}
                    drag={many ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={(_e, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1) }}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: zoom.on ? 1.8 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: zoom.on ? 0.4 : 0.7, ease: EASE }}
                    style={{ transformOrigin: `${zoom.x}% ${zoom.y}%` }}
                    className="absolute inset-0 h-full w-full touch-pan-y object-cover"
                  />
                </AnimatePresence>
                {product.bestseller && <span className="absolute top-5 left-5 z-10 bg-white/90 px-3 py-1.5 t-caption">Bestseller</span>}
                {many && <div className="absolute right-4 bottom-4 z-10 flex gap-2">
                  <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="grid size-11 place-items-center rounded-pill bg-white/90 transition-colors hover:bg-white"><ArrowLeftOutline24 className="size-5" strokeWidth={1.5} /></button>
                  <button type="button" onClick={() => go(1)} aria-label="Next photo" className="grid size-11 place-items-center rounded-pill bg-white/90 transition-colors hover:bg-white"><ArrowRightOutline24 className="size-5" strokeWidth={1.5} /></button>
                </div>}
              </motion.div>
              {many && <div className="grid grid-cols-4 gap-3" role="tablist" aria-label="Product photos">
                {product.gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-label={`Show photo ${i + 1}`}
                    onClick={() => setActive(i)}
                    className={`aspect-square overflow-hidden bg-surface-50 transition-all duration-300 ${i === active ? 'ring-2 ring-brand-900 ring-offset-2' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>}
            </div>

            <div className="flex flex-col gap-6">
              <Reveal as="p" className="t-eyebrow text-text-muted">{cat?.name}</Reveal>
              <SplitWords as="h1" inView={false} text={product.name} className="t-display-md" />
              <Reveal className="flex items-center gap-3 text-[15px]">
                <span className="flex" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (i < Math.round(product.rating) ? <StarGlyph24 key={i} className='size-4' /> : <StarOutline24 key={i} className='size-4' strokeWidth={1.5} />))}
                </span>
                <span>{product.rating} · {product.reviews} reviews</span>
              </Reveal>
              <Reveal as="p" className="t-headline-sm">{formatPrice(product.price)}</Reveal>
              <Reveal as="p" className="t-paragraph-sm text-text-muted">{product.tagline}</Reveal>
              <Reveal className="grid grid-cols-2 gap-3 border-y border-brand-100 py-5 text-[15px]">
                {product.shade && <p><span className="text-text-muted">Shade</span><br /><span className="font-medium">{product.shade}</span></p>}
                <p><span className="text-text-muted">Size</span><br /><span className="font-medium">{product.size}</span></p>
              </Reveal>
              <Reveal className="flex flex-wrap gap-3">
                <QtyStepper value={qty} onChange={setQty} max={MAX_QTY} />
                <button type="button" className="btn-dark flex-1" onClick={() => addToCart(product.id, qty)}>
                  <PlusOutline24 className="size-4" /> Add to bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-pressed={wished}
                  aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="grid size-14 place-items-center border border-brand-200 transition-colors hover:bg-brand-100"
                >
                  {wished ? <HeartGlyph24 /> : <HeartOutline24 strokeWidth={1.5} />}
                </button>
              </Reveal>
              <Reveal>
                <button type="button" className="btn-soft w-full" onClick={() => { addToCart(product.id, qty, { open: false }); navigate('/checkout') }}>
                  Buy it now
                </button>
              </Reveal>
              <Reveal className="grid gap-3 text-[15px] sm:grid-cols-3">
                {[[TruckOutline24, 'Free shipping over $500'], [ShieldLockOutline24, 'Secure checkout'], [LeafOutline24, 'Cruelty-free & vegan']].map(([Icon, t]) => (
                  <p key={t} className="flex items-center gap-2 bg-surface-50 px-4 py-3"><Icon className="size-5 shrink-0" strokeWidth={1.5} />{t}</p>
                ))}
              </Reveal>
              <Accordion items={details} />
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-surface-50 section-y">
          <div className="container-site">
            <SplitWords text="You May Also Love" className="t-headline-lg" />
            <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export function Accordion({ items, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-brand-100">
      {items.map(([title, body], i) => {
        const isOpen = open === i
        return (
          <div key={title} className="border-t border-brand-100">
            <h3>
              <button type="button" className="flex w-full items-center justify-between py-5 text-left t-title-product" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                {title}
                <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.4, ease: EASE }}><PlusOutline24 strokeWidth={1.5} /></motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                  <div className="pb-6 t-body-md text-text-muted">{body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

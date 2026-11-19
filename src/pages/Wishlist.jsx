import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { getProduct } from '../data/products.js'
import { useDocumentTitle } from '../lib/utils.js'
import ProductCard from '../components/ProductCard.jsx'
import { Breadcrumbs } from '../components/PageHero.jsx'
import { EASE, SplitWords } from '../components/motion.jsx'
import { HeartOutline24 } from '../components/icons'

export default function Wishlist() {
  useDocumentTitle('Wishlist')
  const { wishlist, addToCart } = useShop()
  const items = wishlist.map(getProduct).filter(Boolean)
  return (
    <section className="min-h-[70vh] bg-surface-50 pt-10 pb-16 md:pt-14 md:pb-24">
      <div className="container-site">
        <Breadcrumbs items={[['Wishlist']]} />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <SplitWords as="h1" inView={false} text="Your Wishlist" className="t-display-md" />
          {items.length > 0 && (
            <button type="button" className="btn-dark" onClick={() => items.forEach((p, i) => addToCart(p.id, 1, { open: i === items.length - 1 }))}>
              Add All To Bag
            </button>
          )}
        </div>
        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-start gap-6 bg-white p-8 md:p-14">
            <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.6 }}><HeartOutline24 className="size-10" strokeWidth={1.3} /></motion.span>
            <p className="t-headline-sm">Nothing saved yet</p>
            <p className="t-body-md text-text-muted">Tap the heart on any product to keep it here for later.</p>
            <Link to="/shop" className="btn-soft">Discover Products</Link>
          </div>
        ) : (
          <motion.div layout className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {items.map((p, i) => (
                <motion.div key={p.id} layout exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4, ease: EASE }}>
                  <ProductCard product={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  )
}

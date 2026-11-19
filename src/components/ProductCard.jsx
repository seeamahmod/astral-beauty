import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { formatPrice } from '../data/catalog.js'
import { EASE } from './motion.jsx'
import { HeartGlyph24, HeartOutline24, PlusOutline24 } from './icons'

/** Product tile from the Figma "Our Products" grid: 495px image, name, price, round wishlist button. */
export default function ProductCard({ product, image = product.image, index = 0, badge = true, wishlist = true, imageClass = 'h-[380px] sm:h-[420px] xl:h-[495px]' }) {
  const { toggleWishlist, isWished, addToCart } = useShop()
  const wished = isWished(product.id)
  return (
    <motion.article
      className="group relative flex flex-col gap-[18px]"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1, ease: EASE, delay: (index % 3) * 0.12 }}
    >
      <Link to={`/product/${product.id}`} className={`relative block w-full overflow-hidden bg-surface-50 ${imageClass}`} aria-label={product.name}>
        <motion.img
          src={image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          initial={{ scale: 1.15 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: EASE }}
        />
        {badge && product.bestseller && (
          <span className="absolute top-5 left-5 bg-white/90 px-3 py-1.5 t-caption text-brand-900">Bestseller</span>
        )}
      </Link>

      {/* Quick add — always visible on touch, slides up on hover for mouse users */}
      <button
        type="button"
        onClick={() => addToCart(product.id)}
        className="absolute right-5 bottom-[78px] flex h-11 items-center gap-2 bg-brand-900 px-4 text-[14px] font-medium text-white transition-all duration-500 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        aria-label={`Add ${product.name} to bag`}
      >
        <PlusOutline24 className="size-4" /> Add to bag
      </button>

      {wishlist && (<button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-5 right-5 grid size-[46px] place-items-center rounded-fav bg-surface-50 transition-transform duration-300 hover:scale-110 active:scale-90"
      >
        <motion.span key={String(wished)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
          {wished ? <HeartGlyph24 className="size-6" /> : <HeartOutline24 className="size-6" strokeWidth={1.5} />}
        </motion.span>
      </button>)}

      <div className="flex flex-col gap-4">
        <Link to={`/product/${product.id}`} className="t-title-product w-fit">
          <span className="link-underline">{product.name}</span>
        </Link>
        <p className="text-body-md leading-none tracking-body text-ink-muted">{formatPrice(product.price)}</p>
      </div>
    </motion.article>
  )
}

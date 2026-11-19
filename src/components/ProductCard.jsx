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

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-4">
          <Link to={`/product/${product.id}`} className="t-title-product w-fit">
            <span className="link-underline">{product.name}</span>
          </Link>
          <p className="text-body-md leading-none tracking-body text-ink-muted">{formatPrice(product.price)}</p>
        </div>
        {/* Quick add — always visible on touch; on mouse devices it slides in when the card is hovered */}
        <button
          type="button"
          onClick={() => addToCart(product.id)}
          className="flex h-11 shrink-0 items-center gap-2 bg-brand-900 px-4 text-[14px] font-medium whitespace-nowrap text-white transition-all duration-500 hover:bg-brand-700 focus-visible:translate-x-0 focus-visible:opacity-100 [@media(hover:hover)]:translate-x-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100"
          aria-label={`Add ${product.name} to bag`}
        >
          <PlusOutline24 className="size-4" /> Add to bag
        </button>
      </div>
    </motion.article>
  )
}

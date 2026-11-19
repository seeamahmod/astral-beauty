import { CATALOG, CATALOG_BY_ID, CATEGORIES } from './catalog.js'

// Home-page product photography (from the Figma design) — used only on the home page.
import home1 from '../assets/home/product-1.webp'
import home2 from '../assets/home/product-2.webp'
import home3 from '../assets/home/product-3.webp'
import home4 from '../assets/home/product-4.webp'
import home5 from '../assets/home/product-5.webp'
import home6 from '../assets/home/product-6.webp'
import home7 from '../assets/home/product-7.webp'
import home8 from '../assets/home/product-8.webp'
import home9 from '../assets/home/product-9.webp'

// Catalogue photography for the inner pages — every file is unique.
const inner = import.meta.glob('../assets/inner/p-*.webp', { eager: true, import: 'default' })
const innerImage = (id) => inner[`../assets/inner/p-${id}.webp`]

const HOME_IMAGES = {
  'velvet-matte-lipstick': home1,
  'precision-brow-pencil': home2,
  'luminous-foundation': home3,
  'satin-luxe-lipstick': home4,
  'elegant-nude-foundation': home5,
  'radiant-silk-cream': home6,
  'golden-glow-serum': home7,
  'rose-face-oil': home8,
  'blush-quad': home9,
}

// Three extra, unique detail shots per product for the product-page gallery.
const galleryFiles = import.meta.glob('../assets/gallery/*.webp', { eager: true, import: 'default' })
const galleryFor = (id) => [1, 2, 3].map((n) => galleryFiles[`../assets/gallery/${id}-${n}.webp`]).filter(Boolean)

export const PRODUCTS = CATALOG.map((p) => ({
  ...p,
  image: innerImage(p.id),
  homeImage: HOME_IMAGES[p.id],
  gallery: [innerImage(p.id), ...galleryFor(p.id)],
}))
export const BESTSELLERS = PRODUCTS.filter((p) => p.bestseller)
export const getProduct = (id) => (CATALOG_BY_ID[id] ? PRODUCTS.find((p) => p.id === id) : undefined)
export { CATEGORIES }

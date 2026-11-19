// Product catalog — pure data, shared by the browser and the /api functions.
// Prices are in US cents. The checkout API always re-prices from this file, so the
// browser can never change what a customer is charged.

import { MORE_PRODUCTS } from './catalog-more.js'

export const CATEGORIES = [
  { id: 'makeup', name: 'Makeup' },
  { id: 'skincare', name: 'Skincare' },
  { id: 'lips', name: 'Lips' },
  { id: 'tools', name: 'Tools' },
]

export const CATALOG = [
  { id: 'velvet-matte-lipstick', name: 'Velvet Matte Lipstick', price: 2800, category: 'lips', bestseller: true, rating: 4.9, reviews: 312, shade: 'Coral Red', size: '3.5 g',
    tagline: 'Weightless, full-colour matte that lasts all day.',
    description: 'A creamy matte formula that glides on in one swipe and sets to a soft-focus finish. Enriched with jojoba oil and vitamin E so lips never feel dry, even after eight hours of wear.',
    ingredients: 'Jojoba seed oil, shea butter, vitamin E, mineral pigments.' },
  { id: 'precision-brow-pencil', name: 'Precision Brow Pencil', price: 2000, category: 'makeup', bestseller: true, rating: 4.8, reviews: 204, shade: 'Soft Brown', size: '0.09 g',
    tagline: 'Hair-like strokes with a built-in spoolie.',
    description: 'An ultra-fine 1.5 mm tip draws natural, hair-like strokes. The waxy, water-resistant formula holds shape all day while the spoolie blends for a softly defined finish.',
    ingredients: 'Candelilla wax, castor seed oil, iron oxides.' },
  { id: 'luminous-foundation', name: 'Luminous Foundation', price: 4500, category: 'makeup', bestseller: true, rating: 4.7, reviews: 488, shade: 'Warm Beige', size: '30 ml',
    tagline: 'Buildable coverage with a lit-from-within glow.',
    description: 'A serum-light foundation that evens tone while letting skin show through. Hyaluronic acid keeps the complexion plump and the light-reflecting finish never looks greasy.',
    ingredients: 'Hyaluronic acid, niacinamide, squalane, mineral pigments.' },
  { id: 'satin-luxe-lipstick', name: 'Satin Luxe Lipstick', price: 2800, category: 'lips', bestseller: true, rating: 4.8, reviews: 276, shade: 'Peach Satin', size: '3.5 g',
    tagline: 'Satin shine with the comfort of a balm.',
    description: 'A cushiony bullet that melts onto lips with rich colour and a luminous satin finish. Rosehip oil conditions while you wear it.',
    ingredients: 'Rosehip oil, murumuru butter, vitamin E.' },
  { id: 'elegant-nude-foundation', name: 'Elegant Nude Foundation', price: 2000, category: 'makeup', bestseller: true, rating: 4.6, reviews: 158, shade: 'Nude 02', size: '30 ml',
    tagline: 'Second-skin coverage in a soft matte finish.',
    description: 'A breathable, oil-free formula that blurs pores and controls shine without masking your skin. Ideal for combination and oily skin types.',
    ingredients: 'Silica, niacinamide, green tea extract.' },
  { id: 'radiant-silk-cream', name: 'Radiant Silk Cream', price: 4500, category: 'skincare', bestseller: true, rating: 4.9, reviews: 521, size: '50 ml',
    tagline: 'A whipped moisturiser for a dewy, silky finish.',
    description: 'Ceramides and peptides restore the skin barrier while a silk-protein complex leaves a soft, luminous finish. Layers perfectly under makeup.',
    ingredients: 'Ceramide NP, peptides, silk amino acids, squalane.' },
  { id: 'nude-lip-trio', name: 'Nude Lipstick Trio', price: 6200, category: 'lips', rating: 4.8, reviews: 98, shade: 'Rose · Bare · Mocha', size: '3 × 3.5 g',
    tagline: 'Three everyday nudes in polished gold cases.',
    description: 'A curated trio of our most-loved neutral shades, from a soft rosy pink to a warm mocha. Wear alone or blend for your perfect nude.',
    ingredients: 'Jojoba seed oil, shea butter, mineral pigments.' },
  { id: 'gloss-swatch-set', name: 'Glass Gloss Set', price: 3400, category: 'lips', rating: 4.7, reviews: 143, shade: 'Berry · Rose · Fig', size: '3 × 4 ml',
    tagline: 'High-shine glosses that never feel sticky.',
    description: 'A trio of cushion-soft glosses with a mirror-like finish. Plant oils keep lips hydrated while the doe-foot applicator gives precise, even colour.',
    ingredients: 'Sunflower seed oil, hyaluronic spheres, vitamin E.' },
  { id: 'silk-loose-powder', name: 'Silk Loose Powder', price: 3200, category: 'makeup', rating: 4.6, reviews: 187, shade: 'Peach Veil', size: '12 g',
    tagline: 'Sets makeup with an airbrushed, soft-focus veil.',
    description: 'A micro-milled setting powder that locks in makeup without settling into fine lines. The peach tint brightens and corrects under the eyes.',
    ingredients: 'Rice powder, silica, kaolin.' },
  { id: 'golden-glow-serum', name: 'Golden Glow Serum', price: 5200, category: 'skincare', bestseller: true, rating: 4.8, reviews: 236, size: '30 ml',
    tagline: 'Vitamin C serum for brighter, even-toned skin.',
    description: 'A stable 15% vitamin C complex fades dark spots and boosts radiance, while ferulic acid and vitamin E defend against daily pollution.',
    ingredients: 'Ascorbyl glucoside, ferulic acid, vitamin E, sea buckthorn.' },
  { id: 'rose-face-oil', name: 'Rose Face Oil', price: 4800, category: 'skincare', bestseller: true, rating: 4.9, reviews: 174, size: '30 ml',
    tagline: 'A nourishing facial oil with Damask rose.',
    description: 'Cold-pressed rosehip and camellia oils melt into skin to soften, restore and leave a healthy glow. Use alone or add a drop to your moisturiser.',
    ingredients: 'Rosehip oil, camellia oil, Damask rose otto.' },
  { id: 'hydra-dew-serum', name: 'Hydra Dew Serum', price: 3800, category: 'skincare', rating: 4.7, reviews: 302, size: '30 ml',
    tagline: 'Multi-weight hyaluronic acid for deep hydration.',
    description: 'Five weights of hyaluronic acid hydrate every layer of the skin, while panthenol calms and soothes. Skin feels bouncy and looks dewy.',
    ingredients: 'Hyaluronic acid (5 weights), panthenol, allantoin.' },
  { id: 'pure-drops-essence', name: 'Pure Drops Essence', price: 3600, category: 'skincare', rating: 4.6, reviews: 119, size: '50 ml',
    tagline: 'A clear, lightweight essence to prep the skin.',
    description: 'A watery essence with fermented rice and centella that balances, primes and helps every next step absorb better.',
    ingredients: 'Fermented rice filtrate, centella asiatica, betaine.' },
  { id: 'blush-quad', name: 'Cheek Blush Quad', price: 3900, category: 'makeup', bestseller: true, rating: 4.8, reviews: 166, shade: 'Peony & Plum', size: '4 × 2 g',
    tagline: 'Four buildable blushes from soft peach to plum.',
    description: 'Silky, blendable powders that melt into the cheeks for a natural flush. Mix the shades to create your own signature colour.',
    ingredients: 'Mica, silica, squalane.' },
  { id: 'nude-eyeshadow-palette', name: 'Nude Eyeshadow Palette', price: 4600, category: 'makeup', rating: 4.7, reviews: 211, shade: 'Desert Nudes', size: '5 × 1.5 g',
    tagline: 'Five matte and shimmer neutrals for every day.',
    description: 'A refined edit of warm neutrals with buttery mattes and soft shimmers. Comes with a dual-ended sponge applicator.',
    ingredients: 'Mica, magnesium stearate, jojoba esters.' },
  { id: 'kabuki-blush-brush', name: 'Kabuki Blush Brush', price: 2400, category: 'tools', rating: 4.9, reviews: 92, size: '1 brush',
    tagline: 'Ultra-soft vegan bristles with a birch handle.',
    description: 'A domed, densely-packed brush that diffuses blush and bronzer into a seamless finish. Cruelty-free synthetic fibres and a sustainable birch handle.',
    ingredients: 'Vegan synthetic fibres, FSC-certified birch.' },
  { id: 'desert-sand-concentrate', name: 'Desert Sand Concentrate', price: 5600, category: 'skincare', rating: 4.8, reviews: 84, size: '15 ml',
    tagline: 'A retinal night concentrate for smoother skin.',
    description: 'A gentle encapsulated retinal refines texture and fine lines overnight, cushioned by bakuchiol and prickly-pear oil to minimise irritation.',
    ingredients: 'Encapsulated retinal, bakuchiol, prickly pear seed oil.' },
  { id: 'velvet-cream-cleanser', name: 'Velvet Cream Cleanser', price: 2600, category: 'skincare', rating: 4.7, reviews: 260, size: '150 ml',
    tagline: 'A milky cleanser that removes makeup gently.',
    description: 'A pH-balanced cream cleanser that melts away makeup and SPF without stripping. Oat and glycerin leave skin soft and comfortable.',
    ingredients: 'Colloidal oat, glycerin, coconut-derived cleansers.' },
  ...MORE_PRODUCTS,
]

export const CATALOG_BY_ID = Object.fromEntries(CATALOG.map((p) => [p.id, p]))

export const FREE_SHIPPING_THRESHOLD = 50000

// We ship from Bangladesh. Prices are in US cents; Bangladesh rates are set in taka.
export const BDT_PER_USD = 122
export const BD_SHIPPING_BDT = { dhaka: 70, outside: 120 }
const bdtToCents = (bdt) => Math.round((bdt / BDT_PER_USD) * 100)
export const SHIPPING_ZONES = [
  { id: 'south-asia', label: 'South Asia', countries: ['IN'], cents: 1295, days: '5–8' },
  { id: 'asia', label: 'Asia & Middle East', countries: ['AE', 'SA', 'SG', 'MY', 'JP'], cents: 1795, days: '6–10' },
  { id: 'europe', label: 'Europe', countries: ['GB', 'DE', 'FR', 'IT', 'ES', 'NL', 'SE', 'IE'], cents: 2495, days: '8–12' },
  { id: 'world', label: 'Americas & Oceania', countries: ['US', 'CA', 'AU', 'NZ'], cents: 2995, days: '8–14' },
]

/** Guesses the Bangladesh delivery area from a city name. */
export const areaFromCity = (city) => (/dhaka|ঢাকা/i.test(String(city || '')) ? 'dhaka' : 'outside')

/**
 * Shipping for a destination { country, area } before free-shipping rules.
 * Returns { cents, label, bdt? } or null when the destination isn't known yet.
 */
export function shippingRate(dest) {
  if (!dest?.country) return null
  if (dest.country === 'BD') {
    const area = dest.area === 'dhaka' ? 'dhaka' : 'outside'
    const bdt = BD_SHIPPING_BDT[area]
    return { cents: bdtToCents(bdt), bdt, label: area === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka', days: area === 'dhaka' ? '1–2' : '2–4' }
  }
  const zone = SHIPPING_ZONES.find((z) => z.countries.includes(dest.country)) || SHIPPING_ZONES[SHIPPING_ZONES.length - 1]
  return { cents: zone.cents, label: `International · ${zone.label}`, days: zone.days }
}
export const MAX_QTY = 10

// Coupon codes (case-insensitive). The server applies them through priceCart too, so the
// browser can't invent a discount. min = minimum subtotal in cents.
export const COUPONS = {
  WELCOME10: { type: 'percent', value: 10, label: '10% off your order' },
  ASTRAL20: { type: 'percent', value: 20, min: 10000, label: '20% off orders over $100' },
  SAVE15: { type: 'amount', value: 1500, min: 7500, label: '$15 off orders over $75' },
  FREESHIP: { type: 'shipping', label: 'Free shipping' },
}

/** Checks a coupon against a subtotal. Returns { code, label, discount, freeShipping } or { error }. */
export function checkCoupon(raw, subtotal) {
  const code = String(raw || '').trim().toUpperCase().slice(0, 24)
  if (!code) return null
  const c = COUPONS[code]
  if (!c) return { code, error: 'That code isn’t valid.' }
  if (c.min && subtotal < c.min) return { code, error: `This code needs a subtotal of ${formatPrice(c.min)} or more.` }
  const discount = c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : c.type === 'amount' ? Math.min(c.value, subtotal) : 0
  return { code, label: c.label, discount, freeShipping: c.type === 'shipping' }
}

/**
 * Re-prices a cart from the catalog, with an optional coupon and destination { country, area }.
 * Without a destination, shipping is null ("calculated at checkout"). Unknown ids and bad quantities are dropped.
 */
export function priceCart(items, couponCode, dest) {
  const lines = []
  for (const item of Array.isArray(items) ? items.slice(0, 50) : []) {
    const product = CATALOG_BY_ID[item?.id]
    const qty = Math.floor(Number(item?.qty))
    if (!product || !Number.isFinite(qty) || qty < 1) continue
    lines.push({ product, qty: Math.min(qty, MAX_QTY) })
  }
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const coupon = subtotal > 0 ? checkCoupon(couponCode, subtotal) : null
  const valid = coupon && !coupon.error ? coupon : null
  const discount = valid?.discount || 0
  const rate = shippingRate(dest)
  const free = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD || !!valid?.freeShipping
  const shipping = free ? 0 : rate ? rate.cents : null
  return { lines, subtotal, discount, shipping, shippingInfo: rate, freeShipping: free && subtotal > 0, total: subtotal - discount + (shipping || 0), coupon }
}

export const formatPrice = (cents) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)

/** "Calculated at checkout", "Free", "৳70 · $0.57" or "$24.95" for a priced cart or stored order. */
export function shippingText(shipping, country) {
  if (shipping == null) return 'Calculated at checkout'
  if (shipping === 0) return 'Free'
  if (country === 'BD') return `৳${Math.round((shipping / 100) * BDT_PER_USD)} · ${formatPrice(shipping)}`
  return formatPrice(shipping)
}

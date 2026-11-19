import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CATALOG_BY_ID, MAX_QTY, checkCoupon, priceCart } from '../data/catalog.js'
import { storage } from '../lib/utils.js'

const ShopContext = createContext(null)

// Only ids that exist in the catalog survive a reload, so tampered storage can't inject items.
const sanitizeCart = (raw) =>
  (Array.isArray(raw) ? raw : [])
    .filter((i) => CATALOG_BY_ID[i?.id])
    .map((i) => ({ id: i.id, qty: Math.min(MAX_QTY, Math.max(1, Math.floor(Number(i.qty)) || 1)) }))
const sanitizeList = (raw) => (Array.isArray(raw) ? raw.filter((id) => CATALOG_BY_ID[id]) : [])

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => sanitizeCart(storage.get('astra:cart', [])))
  const [wishlist, setWishlist] = useState(() => sanitizeList(storage.get('astra:wishlist', [])))
  const [coupon, setCoupon] = useState(() => { const c = storage.get('astra:coupon', ''); return typeof c === 'string' ? c.slice(0, 24) : '' })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  useEffect(() => storage.set('astra:cart', cart), [cart])
  useEffect(() => storage.set('astra:wishlist', wishlist), [wishlist])
  useEffect(() => storage.set('astra:coupon', coupon), [coupon])

  // Keep tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'astra:cart') setCart(sanitizeCart(storage.get('astra:cart', [])))
      if (e.key === 'astra:wishlist') setWishlist(sanitizeList(storage.get('astra:wishlist', [])))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toast = useCallback((message) => {
    const id = ++toastId.current
    setToasts((t) => [...t.slice(-2), { id, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const addToCart = useCallback(
    (id, qty = 1, { open = true } = {}) => {
      if (!CATALOG_BY_ID[id]) return
      setCart((c) => {
        const existing = c.find((i) => i.id === id)
        if (existing) return c.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        return [...c, { id, qty: Math.min(MAX_QTY, qty) }]
      })
      toast(`${CATALOG_BY_ID[id].name} added to your bag`)
      if (open) setDrawerOpen(true)
    },
    [toast],
  )

  const setQty = useCallback((id, qty) => {
    setCart((c) => (qty < 1 ? c.filter((i) => i.id !== id) : c.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i))))
  }, [])

  const removeFromCart = useCallback((id) => setCart((c) => c.filter((i) => i.id !== id)), [])
  const clearCart = useCallback(() => { setCart([]); setCoupon('') }, [])

  const toggleWishlist = useCallback(
    (id) => {
      setWishlist((w) => {
        const has = w.includes(id)
        toast(has ? 'Removed from your wishlist' : `${CATALOG_BY_ID[id].name} saved to your wishlist`)
        return has ? w.filter((x) => x !== id) : [...w, id]
      })
    },
    [toast],
  )

  const totals = useMemo(() => priceCart(cart, coupon), [cart, coupon])

  /** Applies a coupon if it's valid for the current bag; returns the check result for the UI. */
  const applyCoupon = useCallback((code) => {
    const result = checkCoupon(code, priceCart(cart).subtotal)
    if (result && !result.error) { setCoupon(result.code); toast(`Code ${result.code} applied: ${result.label}`) }
    return result
  }, [cart, toast])
  const removeCoupon = useCallback(() => setCoupon(''), [])
  const count = cart.reduce((n, i) => n + i.qty, 0)

  const value = {
    cart, count, totals, addToCart, setQty, removeFromCart, clearCart, coupon, applyCoupon, removeCoupon,
    wishlist, toggleWishlist, isWished: (id) => wishlist.includes(id),
    drawerOpen, setDrawerOpen, searchOpen, setSearchOpen, toasts, toast,
  }
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used inside ShopProvider')
  return ctx
}

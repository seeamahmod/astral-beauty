import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useShop } from '../context/ShopContext.jsx'
import { CATEGORIES } from '../data/catalog.js'
import { EASE } from './motion.jsx'
import { CartOutline24, ChevronDownOutline24, HeartOutline24, MagnifierOutline24, MenuOutline24, XmarkOutline24 } from './icons'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'Company' },
  { to: '/shop', label: 'Products', menu: true },
  { to: '/contact', label: 'Contact us' },
]

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

export default function Header() {
  const { count, setDrawerOpen, setSearchOpen, wishlist } = useShop()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const { pathname, search } = useLocation()
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 44)
    setHidden(y > 300 && y > prev && !mobileOpen)
  })

  // Expose the visible header height so other sticky bars can sit right under it.
  useEffect(() => {
    const set = () => {
      const h = hidden ? 0 : window.matchMedia('(min-width: 1024px)').matches ? 80 : 64
      document.documentElement.style.setProperty('--header-offset', h + 'px')
    }
    set()
    window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [hidden])

  useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [pathname, search])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  useEffect(() => {
    if (!menuOpen) return
    const close = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false) }
    const esc = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [menuOpen])

  return (
    <>
      <div className="flex h-11 items-center justify-center bg-brand-900 px-4 text-center print:hidden">
        <p className="t-button-md text-[13px] uppercase text-topbar-text sm:text-body-md">Free worldwide shipping on orders over $500</p>
      </div>

      <motion.header
        className={`sticky top-0 z-40 bg-white transition-shadow duration-300 print:hidden ${scrolled ? 'shadow-[0_1px_0_rgba(69,48,48,0.08)]' : ''}`}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="container-site relative flex h-16 items-center justify-between lg:h-20">
          {/* Mobile: menu button */}
          <button
            type="button"
            className="-ml-2 grid size-11 place-items-center xl:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <MenuOutline24 />
          </button>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden items-center gap-8 xl:flex">
            {NAV.map((item) =>
              item.menu ? (
                <div
                  key={item.to}
                  ref={menuRef}
                  className="relative"
                  onMouseEnter={() => canHover() && setMenuOpen(true)}
                  onMouseLeave={() => canHover() && setMenuOpen(false)}
                >
                  <button
                    type="button"
                    className="t-button-md flex items-center gap-1 uppercase"
                    aria-expanded={menuOpen}
                    aria-haspopup="true"
                    onClick={() => setMenuOpen((o) => !o)}
                  >
                    <span className="link-underline">{item.label}</span>
                    <ChevronDownOutline24 className={`size-[18px] transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`} strokeWidth={1} />
                  </button>
                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, clipPath: 'inset(0 0 100% 0)' }}
                        animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ opacity: 0, y: 6, clipPath: 'inset(0 0 100% 0)' }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="absolute top-full left-0 z-50 w-64 pt-5"
                      >
                        <ul className="bg-white p-3 shadow-[0_24px_60px_-20px_rgba(69,48,48,0.35)]">
                          <li><MenuLink to="/shop">All products</MenuLink></li>
                          {CATEGORIES.map((c) => (
                            <li key={c.id}><MenuLink to={`/shop?category=${c.id}`}>{c.name}</MenuLink></li>
                          ))}
                          <li className="mt-1 border-t border-brand-100 pt-1"><MenuLink to="/wishlist">Wishlist</MenuLink></li>
                          <li><MenuLink to="/track">Track order</MenuLink></li>
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `t-button-md uppercase ${isActive ? 'underline underline-offset-8' : ''}`}>
                  <span className="link-underline">{item.label}</span>
                </NavLink>
              ),
            )}
          </nav>

          <Link to="/" className="absolute left-1/2 -translate-x-1/2 text-[32px] leading-none font-medium tracking-[-1.5px] lg:text-headline-sm" aria-label="Astrál — home">
            Astrál
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <IconButton label="Search products" onClick={() => setSearchOpen(true)}>
              <MagnifierOutline24 strokeWidth={1.5} />
            </IconButton>
            <Link to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`} className="relative hidden size-[52px] place-items-center rounded-pill bg-surface-shade transition-colors hover:bg-brand-100 sm:grid">
              <HeartOutline24 strokeWidth={1.5} />
              {wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>
            <IconButton label={`Shopping bag, ${count} items`} onClick={() => setDrawerOpen(true)}>
              <CartOutline24 strokeWidth={1.5} />
              <AnimatePresence>{count > 0 && <Badge key={count} n={count} />}</AnimatePresence>
            </IconButton>
          </div>
        </div>
      </motion.header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  )
}

function MenuLink({ to, children }) {
  return (
    <Link to={to} className="block px-4 py-3 t-button-md transition-colors hover:bg-surface-50">
      {children}
    </Link>
  )
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative grid size-11 place-items-center rounded-pill bg-surface-shade transition-colors hover:bg-brand-100 sm:size-[52px]"
    >
      {children}
    </button>
  )
}

function Badge({ n }) {
  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
      className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-brand-900 px-1 text-[11px] leading-5 font-medium text-white"
    >
      {n}
    </motion.span>
  )
}

function MobileMenu({ open, onClose }) {
  const links = [
    ['/', 'Home'],
    ['/shop', 'Shop all'],
    ['/shop?category=makeup', 'Makeup'],
    ['/shop?category=skincare', 'Skincare'],
    ['/about', 'Company'],
    ['/blog', 'Journal'],
    ['/wishlist', 'Wishlist'],
    ['/track', 'Track order'],
    ['/contact', 'Contact us'],
  ]
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col bg-brand-100 xl:hidden"
          initial={{ clipPath: 'circle(0% at 32px 32px)' }}
          animate={{ clipPath: 'circle(150% at 32px 32px)' }}
          exit={{ clipPath: 'circle(0% at 32px 32px)' }}
          transition={{ duration: 0.7, ease: EASE }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <button type="button" className="-ml-2 grid size-11 place-items-center" onClick={onClose} aria-label="Close menu">
              <XmarkOutline24 />
            </button>
            <span className="text-[32px] leading-none font-medium tracking-[-1.5px]">Astrál</span>
            <span className="size-11" />
          </div>
          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center gap-1 overflow-y-auto px-6 pb-10">
            {links.map(([to, label], i) => (
              <motion.div key={to} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: EASE }}>
                <Link to={to} className="block py-2 text-[38px] leading-tight font-medium tracking-[-1px] active:opacity-60">
                  {label}
                </Link>
              </motion.div>
            ))}
          </nav>
          <p className="px-6 pb-8 text-[15px] text-text-muted">(503) 338-2573 · help@astralbeauty.com</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { BESTSELLERS } from '../data/products.js'
import { useDocumentTitle } from '../lib/utils.js'
import ProductCard from '../components/ProductCard.jsx'
import { CountUp, EASE, Parallax, ParallaxImage, Reveal, ScrollIn, SMOOTH, SplitWords, useParallaxOn, useTouchMotion } from '../components/motion.jsx'
import { ArrowUpRightOutline24, HandHoldingCoinOutline24, PlusOutline24, ShieldLockOutline24, TruckOutline24 } from '../components/icons'

import heroMain from '../assets/home/hero-main.webp'
import heroSmall from '../assets/home/hero-small.webp'
import avatar1 from '../assets/home/avatar-1.webp'
import avatar2 from '../assets/home/avatar-2.webp'
import avatar3 from '../assets/home/avatar-3.webp'
import strip1 from '../assets/home/strip-1.webp'
import strip2 from '../assets/home/strip-2.webp'
import strip3 from '../assets/home/strip-3.webp'
import strip4 from '../assets/home/strip-4.webp'
import strip5 from '../assets/home/strip-5.webp'
import strip6 from '../assets/home/strip-6.webp'
import strip7 from '../assets/home/strip-7.webp'
import catFoundation from '../assets/home/cat-foundation.webp'
import catSkincare from '../assets/home/cat-skincare.webp'
import catBases from '../assets/home/cat-bases.webp'
import elevate from '../assets/home/elevate.webp'
import regimen from '../assets/home/regimen.webp'
import latestMakeup from '../assets/home/latest-makeup.webp'
import latestSkin from '../assets/home/latest-skin.webp'
import latestEyes from '../assets/home/latest-eyes.webp'
import latestLips from '../assets/home/latest-lips.webp'
import latestRitual from '../assets/home/latest-ritual.webp'
import review1 from '../assets/home/review-1.webp'
import review2 from '../assets/home/review-2.webp'
import review3 from '../assets/home/review-3.webp'
import review4 from '../assets/home/review-4.webp'
import review5 from '../assets/home/review-5.webp'
import blog1 from '../assets/home/blog-1.webp'
import blog2 from '../assets/home/blog-2.webp'

export default function Home() {
  useDocumentTitle()
  return (
    <>
      <Hero />
      <Welcome />
      <ExploreByProduct />
      <Elevate />
      <Regimen />
      <TrustBar />
      <OurProducts />
      <Latest />
      <Reviews />
      <BlogTeaser />
    </>
  )
}

/* ------------------------------------------------------------------ Hero */

function Hero() {
  const wrapRef = useRef(null)
  const sectionRef = useRef(null)
  const ghostRef = useRef(null)
  const on = useParallaxOn()
  const [geo, setGeo] = useState(null)
  const { scrollY } = useScroll()

  // Measure where the image starts (ghost box) and where the viewport sits while the hero is pinned.
  useEffect(() => {
    // Phones/tablets keep the static design layout; the pinned grow effect is desktop-only.
    if (!on) { setGeo(null); return }
    const measure = () => {
      const sec = sectionRef.current
      const ghost = ghostRef.current
      const wrap = wrapRef.current
      if (!sec || !ghost || !wrap) return
      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      const secH = sec.offsetHeight
      const stickyTop = Math.min(0, vh - secH)
      let pLeft = 0
      let pTop = 0
      let node = ghost.offsetParent
      while (node && node !== sec) { pLeft += node.offsetLeft; pTop += node.offsetTop; node = node.offsetParent }
      const pin = Math.round(vh * 1.2)
      setGeo({
        start: { left: ghost.offsetLeft, top: ghost.offsetTop, w: ghost.offsetWidth, h: ghost.offsetHeight },
        end: { left: -pLeft, top: -stickyTop - pTop, w: vw, h: vh },
        stickyTop,
        pre: Math.max(0, secH - vh),
        pin,
        wrapTop: wrap.getBoundingClientRect().top + window.scrollY,
        secH,
      })
    }
    measure()
    const t = setTimeout(measure, 600) // after fonts and intro settle
    window.addEventListener('resize', measure)
    return () => { clearTimeout(t); window.removeEventListener('resize', measure) }
  }, [on])

  const g = on ? geo : null
  // 0 -> 1 while the hero is pinned
  const p = useTransform(scrollY, (y) => (g ? Math.min(1, Math.max(0, (y - g.wrapTop - g.pre) / g.pin)) : 0))
  // 0 -> 1 across the whole hero (pre-scroll + pin), for the lighter parallax layers
  const all = useTransform(scrollY, (y) => (g ? Math.min(1, Math.max(0, (y - g.wrapTop) / (g.pre + g.pin))) : 0))
  const ease = (v) => 1 - Math.pow(1 - v, 2.2)
  const mix = (a, b, v) => a + (b - a) * ease(v)
  const left = useTransform(p, (v) => (g ? mix(g.start.left, g.end.left, v) : 0))
  const top = useTransform(p, (v) => (g ? mix(g.start.top, g.end.top, v) : 0))
  const width = useTransform(p, (v) => (g ? mix(g.start.w, g.end.w, v) : 0))
  const height = useTransform(p, (v) => (g ? mix(g.start.h, g.end.h, v) : 0))
  const rotate = useTransform(p, (v) => -8.67 * (1 - ease(v)))
  const shadowOpacity = useTransform(p, [0, 0.6], [1, 0])
  const fade = useTransform(p, [0, 0.45], [1, 0])
  const smallY = useTransform(all, [0, 1], [0, -260])
  const smallRotate = useTransform(all, [0, 1], [10, 26])
  const titleY = useTransform(all, [0, 1], [0, -80])
  const wordY = useTransform(all, [0, 1], [0, 140])

  // Pointer parallax for the small photo (mouse / trackpad only, never on touch).
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 80, damping: 20 })
  const sy = useSpring(my, { stiffness: 80, damping: 20 })
  const tiltX = useTransform(sx, (v) => v * -30)
  const tiltY = useTransform(sy, (v) => v * -24)
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !on) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const intro = (delay) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, ease: EASE, delay } })
  const mainBox = 'absolute top-6 left-1/2 -ml-[130px] h-[340px] w-[260px] sm:-ml-[150px] sm:h-[400px] sm:w-[300px] lg:top-[422px] lg:-ml-[198px] lg:h-[458px] lg:w-[396px]'

  return (
    // The wrapper adds scroll distance; the hero stays pinned while the image grows to fill the screen.
    <div ref={wrapRef} style={g ? { height: g.secH + g.pin } : undefined}>
      <section
        ref={sectionRef}
        onPointerMove={onPointerMove}
        style={g ? { top: g.stickyTop } : undefined}
        className="sticky min-h-svh overflow-hidden bg-brand-100"
        aria-label="Astrál — Redefining beauty standards"
      >
        <div className="container-site relative flex flex-col items-center pt-12 pb-0 lg:block lg:h-[956px] lg:pt-0">
          <motion.div style={{ y: titleY, opacity: fade }} className="relative z-10 text-center lg:absolute lg:top-[57px] lg:left-1/2 lg:w-[649px] lg:-translate-x-1/2">
            <SplitWords as="h1" inView={false} delay={0.15} text="Redefining Beauty Standards" className="t-display-md text-brand-900" />
          </motion.div>

          {/* Copy + CTA (right column on desktop) */}
          <motion.div style={{ opacity: fade }} className="relative z-10 mt-6 flex flex-col items-center gap-8 text-center lg:absolute lg:top-[259px] lg:right-8 min-[1366px]:right-0 lg:mt-0 lg:block lg:w-[308px] lg:text-left">
            <motion.p {...intro(0.5)} className="max-w-[295px] t-paragraph-sm">
              Our expert-formulated products enhance your innate beauty.
            </motion.p>
            <motion.div {...intro(0.65)} className="lg:mt-[121px]">
              <Link to="/shop" className="btn-dark group w-[308px] max-w-full">
                See our product range
                <ArrowUpRightOutline24 className="size-[18px] transition-transform duration-500 group-hover:rotate-45" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Happy customers */}
          <motion.div style={{ opacity: fade }} className="relative z-10 order-last mt-8 mb-6 lg:absolute lg:top-[531px] lg:left-8 min-[1366px]:left-0 lg:m-0 lg:w-[209px]">
            <motion.div {...intro(0.8)} className="flex flex-col items-center gap-2 lg:items-start">
              <div className="flex">
                {[avatar1, avatar2, avatar3].map((a, i) => (
                  <motion.img
                    key={i}
                    src={a}
                    alt=""
                    width="40"
                    height="40"
                    className="-mr-2.5 size-10 rounded-full border-2 border-brand-100 last:mr-0"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 1 + i * 0.1 }}
                  />
                ))}
              </div>
              <p className="t-body-md">99% happy customers</p>
            </motion.div>
          </motion.div>

          {/* Image stack */}
          <div className="relative mt-10 h-[400px] w-full max-w-[420px] sm:h-[470px] lg:static lg:mt-0 lg:h-auto lg:max-w-none">
            <motion.div style={{ x: tiltX, y: tiltY, opacity: fade }} className="absolute top-0 left-0 z-30 h-[130px] w-[106px] sm:h-[150px] sm:w-[124px] lg:top-[132px] lg:left-[110px] lg:h-[180px] lg:w-[148px]">
              <motion.div style={on ? { y: smallY, rotate: smallRotate } : { rotate: 10 }} className="h-full w-full">
                <motion.img
                  src={heroSmall}
                  alt="Smiling woman holding a jar of Astrál cream"
                  fetchPriority="high"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.2, ease: EASE, delay: 0.4 }}
                  className="h-full w-full object-cover shadow-[0_20px_40px_-20px_rgba(69,48,48,0.5)]"
                />
              </motion.div>
            </motion.div>

            {/* Invisible ghost keeps the design position so the image's starting box can be measured */}
            <div ref={ghostRef} aria-hidden="true" className={`pointer-events-none invisible ${mainBox}`} />

            <motion.div
              style={g ? { left, top, width, height, rotate, marginLeft: 0 } : { rotate: -8.67 }}
              className={`z-40 ${g ? 'absolute' : mainBox}`}
            >
              <motion.div
                className="relative h-full w-full"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.25 }}
              >
                <motion.span style={{ opacity: shadowOpacity }} className="absolute inset-0 shadow-[0_40px_80px_-30px_rgba(69,48,48,0.55)]" aria-hidden="true" />
                <img src={heroMain} alt="Woman applying an Astrál serum to her glowing skin" fetchPriority="high" className="relative h-full w-full object-cover object-[50%_8%]" />
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Giant wordmark */}
        <motion.div
          aria-hidden="true"
          style={on ? { y: wordY, opacity: fade } : undefined}
          // Figma: 684px wordmark, top edge 667px into a 1080px hero, so it bleeds off the sides below ~1800px.
          // Anchored from the bottom (-271/684 em) so the visible slice stays the same at any viewport height.
          className="pointer-events-none relative z-0 -mb-[7.5vw] flex justify-center overflow-hidden leading-none lg:absolute lg:inset-x-0 lg:bottom-[-0.396em] lg:m-0 lg:text-[min(684px,50vw)]"
        >
          <p className="flex text-[min(39.5vw,570px)] leading-[0.82] font-normal tracking-[-0.025em] whitespace-nowrap text-brand-900 lg:text-[length:inherit] lg:leading-none">
            {'Astrál'.split('').map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.3, ease: EASE, delay: 0.3 + i * 0.08 }}
              >
                {ch}
              </motion.span>
            ))}
          </p>
        </motion.div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ Welcome + image strip */

function ScrollFillText({ dark, soft }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 60%'] })
  const words = [...dark.split(' ').map((w) => [w, true]), ...soft.split(' ').map((w) => [w, false])]
  return (
    <p ref={ref} className="t-subtitle w-full max-w-[648px] text-ink-900">
      {words.map(([w], i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.15, 1]) // every word fills to full ink as you scroll
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </>
  )
}

function Welcome() {
  return (
    <section className="bg-white">
      <div className="container-site flex flex-col gap-8 pt-16 md:flex-row md:justify-between md:pt-24 xl:pt-section-y">
        <Reveal as="p" className="t-eyebrow text-ink-900">Welcome to Astrál</Reveal>
        <div className="flex flex-col items-start gap-8 md:w-[648px]">
          <ScrollFillText
            dark="At Astrál, we see makeup as a tool"
            soft="for self-expression and creativity. We're here to help you explore and enhance your natural beauty."
          />
          <Reveal><Link to="/about" className="btn-soft">Our foundation</Link></Reveal>
        </div>
      </div>
      <PinnedGallery />
    </section>
  )
}

const GALLERY = [strip1, strip2, strip3, strip4, strip5, strip6, strip7].map((src, i) => [src, i === 3 ? 'Woman with a towel wrap applying a pink face mask' : 'Astrál beauty portrait'])

/** Figma sizes: small 370×386, large 525×555 (desktop); scaled down on smaller screens. */
function gallerySizes(vw) {
  if (vw >= 1280) return { s: [370, 386], b: [525, 555], gap: 32, pad: Math.max(16, (vw - 1320) / 2) }
  if (vw >= 768) return { s: [280, 292], b: [400, 423], gap: 24, pad: 32 }
  const s = Math.round(vw * 0.5)
  return { s: [s, Math.round(s * 1.043)], b: [Math.round(vw * 0.74), Math.round(vw * 0.74 * 1.057)], gap: 12, pad: 16 }
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/** Pure layout for a given scroll progress: every slide's size and the track offset. */
function galleryLayout(p, vw, n) {
  const { s, b, gap, pad } = gallerySizes(vw)
  const grow = clamp(p / 0.08, 0, 1) // all slides start equal, the focus grows in as you begin scrolling
  const a = clamp((p - 0.04) / 0.9, 0, 1) * (n - 1) // focused slide index (continuous)
  const t = Array.from({ length: n }, (_, i) => clamp(1 - Math.abs(i - a), 0, 1) * grow)
  const w = t.map((k) => s[0] + (b[0] - s[0]) * k)
  const h = t.map((k) => s[1] + (b[1] - s[1]) * k)
  const centers = []
  let acc = 0
  for (let i = 0; i < n; i++) { centers.push(acc + w[i] / 2); acc += w[i] + gap }
  const total = acc - gap
  const lo = Math.floor(a), hi = Math.min(n - 1, lo + 1)
  const focus = centers[lo] + (centers[hi] - centers[lo]) * (a - lo)
  const centred = vw / 2 - focus
  const left = pad
  const right = vw - pad - total
  const x = total <= vw - pad * 2 ? (vw - total) / 2 : clamp(centred, right, left)
  return { x, w, h, maxH: b[1] }
}

function useViewportWidth() {
  const [vw, setVw] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth))
  useEffect(() => {
    const on = () => setVw(window.innerWidth)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return vw
}

function PinnedGallery() {
  return useParallaxOn() ? <PinnedGalleryDesktop /> : <GalleryRow />
}

/** Phones and tablets: the design's image strip as a simple swipeable row. */
function GalleryRow() {
  return (
    <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-16 md:mt-16 md:gap-6 md:px-8 md:pb-24">
      {GALLERY.map(([src, alt], i) => (
        <Reveal key={i} delay={Math.min(i, 3) * 0.08} className="aspect-[370/386] w-[68vw] max-w-[320px] shrink-0 snap-center overflow-hidden bg-surface-50 md:w-[280px]">
          <ParallaxImage src={src} alt={alt} reveal={false} className="h-full w-full" />
        </Reveal>
      ))}
    </div>
  )
}

function PinnedGalleryDesktop() {
  const ref = useRef(null)
  const vw = useViewportWidth()
  const n = GALLERY.length
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })
  const x = useTransform(p, (v) => galleryLayout(v, vw, n).x)
  const maxH = gallerySizes(vw).b[1]
  return (
    // Tall wrapper = scroll distance; the inner stage stays pinned while the slides advance.
    <div ref={ref} className="relative" style={{ height: `calc(100vh + ${n * 45}vh)` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x, height: maxH }} className="flex items-start">
          {GALLERY.map(([src, alt], i) => (
            <GallerySlide key={i} index={i} n={n} vw={vw} progress={p} src={src} alt={alt} last={i === n - 1} />
          ))}
        </motion.div>
        <GalleryCounter progress={p} n={n} />
      </div>
    </div>
  )
}

function GallerySlide({ index, n, vw, progress, src, alt, last }) {
  const { gap } = gallerySizes(vw)
  const width = useTransform(progress, (v) => galleryLayout(v, vw, n).w[index])
  const height = useTransform(progress, (v) => galleryLayout(v, vw, n).h[index])
  // inner parallax: the photo drifts against the track for depth
  const imgX = useTransform(progress, (v) => `${clamp((index / (n - 1) - v) * 30, -12, 12)}%`)
  return (
    <motion.div
      style={{ width, height, marginRight: last ? 0 : gap }}
      className="relative shrink-0 overflow-hidden bg-surface-50"
      initial={{ opacity: 0, y: 80 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 1, ease: EASE, delay: index * 0.06 }}
    >
      <motion.img src={src} alt={alt} loading="lazy" decoding="async" draggable="false" style={{ x: imgX, scale: 1.3 }} className="absolute inset-0 h-full w-full origin-top object-cover object-top" />
    </motion.div>
  )
}

function GalleryCounter({ progress, n }) {
  const label = useTransform(progress, (v) => String(Math.round(clamp((v - 0.04) / 0.9, 0, 1) * (n - 1)) + 1).padStart(2, '0'))
  const bar = useTransform(progress, [0, 1], [0, 1])
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-8 container-site flex items-center gap-4 text-[14px] font-medium text-brand-900">
      <motion.span className="tabular-nums">{label}</motion.span>
      <span className="relative h-px flex-1 bg-brand-200">
        <motion.span style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-brand-900" />
      </span>
      <span className="tabular-nums">{String(n).padStart(2, '0')}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ Explore by product */

function ExploreByProduct() {
  const cats = [
    ['Elegant foundation', catFoundation, '/shop?category=makeup'],
    ['Minimalist skincare', catSkincare, '/shop?category=skincare'],
    ['Foundations & mascaras', catBases, '/shop?category=makeup'],
  ]
  return (
    <section className="bg-surface-50 section-y">
      <div className="container-site">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-[740px] flex-col gap-4">
            <Reveal as="p" className="t-eyebrow">Explore by product</Reveal>
            <SplitWords text="Discover Our Exclusive Makeup And Skincare Lines." className="t-headline-lg" />
          </div>
          <Reveal className="shrink-0"><Link to="/shop" className="btn-outline">View All products</Link></Reveal>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          {cats.map(([name, img, to], i) => (
            <Reveal key={name} delay={i * 0.12}>
              <Link to={to} className="group flex flex-col gap-[18px]">
                <ParallaxImage src={img} alt={name} className="h-[420px] w-full bg-white md:h-[360px] xl:h-[495px]" imgClassName="transition-transform duration-[1.2s] group-hover:scale-105" />
                <span className="flex items-center justify-between">
                  <span className="text-[20px] leading-8 md:text-[22px] xl:text-paragraph-lg">{name}</span>
                  <ArrowUpRightOutline24 className="shrink-0 transition-transform duration-500 group-hover:rotate-45" strokeWidth={1.5} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Elevate (full-bleed parallax) */

function Elevate() {
  const ref = useRef(null)
  const on = useParallaxOn()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-18%', '18%'])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.3, 1.15, 1.3])
  const textY = useTransform(scrollYProgress, [0, 1], [80, -80])
  // Phones/tablets: the photo eases out of a zoom and the copy rises as the band scrolls in.
  const touch = useTouchMotion()
  const sp = useSpring(scrollYProgress, SMOOTH)
  const touchScale = useTransform(sp, [0, 0.5], [1.25, 1])
  const touchTextY = useTransform(sp, [0, 0.5], [60, 0])
  return (
    <section ref={ref} className="relative flex h-[620px] items-center justify-center overflow-hidden md:h-[700px] lg:h-[calc(393px+25vw)] lg:max-h-[1000px]">
      <motion.img src={elevate} alt="" aria-hidden="true" loading="lazy" style={on ? { y, scale } : touch ? { scale: touchScale } : undefined} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-scrim" />
      <motion.div style={on ? { y: textY } : touch ? { y: touchTextY } : undefined} className="relative z-10 flex flex-col items-center gap-8 px-4 text-center text-white">
        <div className="flex flex-col items-center gap-6">
          <SplitWords text="Your Beauty, Elevated" className="t-display-xl" />
          <Reveal as="p" delay={0.2} className="max-w-[569px] t-paragraph-lg">
            Creating beauty essentials with a focus on quality, innovation and elegance
          </Reveal>
        </div>
        <Reveal delay={0.35}><Link to="/about" className="btn-soft">Our identity</Link></Reveal>
      </motion.div>
    </section>
  )
}

/* ------------------------------------------------------------------ Regimen + stats */

function Regimen() {
  return (
    <section className="bg-white section-y">
      <div className="container-site flex flex-col gap-12 lg:flex-row lg:items-stretch">
        <div className="flex flex-1 flex-col justify-between gap-12">
          <div className="flex flex-col items-start gap-6">
            <SplitWords text="Find Your Ideal Beauty Regimen At Astrál" className="t-headline-lg max-w-[589px] text-ink-900" />
            <Reveal as="p" className="t-body-lg text-ink-muted">
              Astrál’s vision is to set new standards in the beauty industry through innovative, eco-friendly methods —
              expanding our influence to drive positive change in cosmetics and beyond.
            </Reveal>
            <Reveal delay={0.1}><Link to="/about#values" className="btn-soft">Our guiding principles</Link></Reveal>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:max-w-[646px]">
            <Reveal className="flex flex-col gap-2 bg-surface-50 p-5 sm:p-6">
              <p className="t-stat text-ink-900"><CountUp to={95} suffix="%" /></p>
              <p className="t-label-lg-stat whitespace-nowrap text-ink-muted">Customer satisfaction</p>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col gap-2 bg-surface-50 p-5 sm:p-6">
              <p className="t-stat text-ink-900"><CountUp to={2.5} decimals={1} suffix="m" /></p>
              <p className="t-label-lg-stat whitespace-nowrap text-ink-muted">Social media fans</p>
            </Reveal>
          </div>
        </div>
        <ParallaxImage src={regimen} alt="Woman basking in warm sunlight with radiant skin" className="h-[480px] flex-1 sm:h-[600px] lg:h-[681px]" strength={10} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Trust bar */

function TrustBar() {
  const items = [
    [TruckOutline24, 'Global delivery', 'Free shipping on orders over $500'],
    [ShieldLockOutline24, 'Secure payments', 'Encrypted, secure transactions'],
    [HandHoldingCoinOutline24, 'Guaranteed authenticity', 'Hassle-free returns within 14 days'],
  ]
  return (
    <section className="bg-white pb-16 md:pb-[60px]">
      <div className="container-site grid gap-4 md:grid-cols-3 md:gap-6">
        {items.map(([Icon, title, text], i) => (
          <Reveal key={title} delay={i * 0.1} className="group flex flex-col items-center gap-6 overflow-hidden bg-surface-50 p-6 text-center">
            <motion.div
              className="grid size-14 place-items-center text-brand-900"
              initial={{ rotate: -20, scale: 0.6, opacity: 0 }}
              whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 + i * 0.1 }}
            >
              <Icon className="size-14 transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" strokeWidth={1.2} />
            </motion.div>
            <div className="flex flex-col gap-2">
              <p className="t-title-card text-brand-900">{title}</p>
              <p className="text-body-md leading-normal tracking-body text-text-muted">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Bestsellers */

function OurProducts() {
  return (
    <section className="bg-surface-50 section-y">
      <div className="container-site">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <Reveal as="p" className="t-eyebrow">Bestselling collection</Reveal>
            <SplitWords text="Our Products" className="t-headline-lg" />
          </div>
          <Reveal><Link to="/shop" className="btn-outline normal-case">Explore All products</Link></Reveal>
        </div>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {BESTSELLERS.map((p, i) => (
            <ProductCard key={p.id} product={p} image={p.homeImage} index={i} badge={false} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Latest in makeup / skincare */

const LATEST = [
  { img: latestMakeup, alt: 'Smiling woman holding a pink Astrál moisturiser', eyebrow: 'Latest in makeup', title: 'Unleash Your Inner Artist', text: 'Discover the latest makeup releases, perfect for expressing your unique style.', to: '/shop?category=makeup' },
  { img: latestSkin, alt: 'Woman in a bathrobe holding an Astrál body lotion', eyebrow: 'Latest in skincare', title: 'Reveal Your Best Skin', text: 'Explore our innovative skincare line, designed for a radiant, healthy you.', to: '/shop?category=skincare', flip: true },
  { img: latestEyes, alt: 'Woman with soft rose eyeshadow against a blush backdrop', eyebrow: 'Latest in eyes', title: 'Define Every Glance', text: 'Soft shadows and liners that build from barely there to beautifully bold.', to: '/shop?category=makeup' },
  { img: latestLips, alt: 'Close-up of glossy lips beside a jar of lip scrub', eyebrow: 'Latest in lips', title: 'Kiss-Ready Comfort', text: 'Nourishing balms and satin colour that keep lips soft from morning to night.', to: '/shop?category=makeup', flip: true },
  { img: latestRitual, alt: 'Woman holding a jar of rich face cream', eyebrow: 'Latest in rituals', title: 'Make Time For You', text: 'Rich creams and oils that turn your daily routine into a moment of calm.', to: '/shop?category=skincare' },
]

/** Desktop: each card pins below the header and the next one slides over it (stacked parallax). */
function Latest() {
  const ref = useRef(null)
  const on = useParallaxOn()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section className="bg-white section-y">
      <div ref={ref} className="container-site flex flex-col gap-6 lg:gap-10">
        {LATEST.map((r, i) => (
          <LatestCard key={r.title} row={r} index={i} n={LATEST.length} progress={scrollYProgress} stack={on} />
        ))}
      </div>
    </section>
  )
}

function LatestCard({ row: r, index, n, progress, stack }) {
  // Cards underneath shrink and dim slightly as later cards cover them.
  const scale = useTransform(progress, [index / n, 1], [1, 1 - (n - 1 - index) * 0.035])
  const dim = useTransform(progress, [index / n, Math.min(1, (index + 1) / n)], [0, index === n - 1 ? 0 : 0.18])
  const Wrap = stack ? 'div' : ScrollIn
  return (
    <Wrap
      className={stack ? 'sticky' : undefined}
      style={stack ? { top: `calc(var(--header-offset, 64px) + 24px + ${index * 14}px)`, zIndex: index + 1 } : undefined}
    >
      <motion.div
        style={stack ? { scale, transformOrigin: 'top center' } : undefined}
        className={`relative grid gap-6 bg-white md:grid-cols-2 lg:h-[min(648px,calc(100svh-var(--header-offset,64px)-96px))] ${r.flip ? 'md:[&>*:first-child]:order-2' : ''}`}
      >
        <ParallaxImage src={r.img} alt={r.alt} className="aspect-square w-full lg:aspect-auto lg:h-full" strength={10} />
        <div className="flex aspect-square flex-col items-center justify-center gap-[25px] bg-surface-50 px-6 text-center text-brand-900 max-md:aspect-auto max-md:py-16 lg:aspect-auto lg:h-full">
          <div className="flex flex-col items-center gap-4">
            <Reveal as="p" className="t-caption">{r.eyebrow}</Reveal>
            <SplitWords text={r.title} className="t-headline-lg" />
            <Reveal as="p" delay={0.15} className="max-w-[384px] text-body-md leading-normal tracking-body">{r.text}</Reveal>
          </div>
          <Reveal delay={0.25}><Link to={r.to} className="btn-soft">View our products</Link></Reveal>
        </div>
        {stack && <motion.span aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-brand-900" />}
      </motion.div>
    </Wrap>
  )
}

/* ------------------------------------------------------------------ Reviews accordion */

const REVIEWS = [
  { name: 'Chloe Bennett', role: 'Makeup artist', place: 'Miami, USA', avatar: review1, quote: 'Astrál Beauty products are a game changer! The quality and pigment are unmatched. I recommend them to all my clients.', tag: 'A must-have in every makeup kit!' },
  { name: 'David Lee', role: 'Beauty editor', place: 'London, UK', avatar: review2, quote: 'Rarely does a new brand get textures this right on the first try. The Luminous Foundation photographs beautifully and wears even better.', tag: 'Editorial-grade formulas at an honest price.' },
  { name: 'Priya Sharma', role: 'Content creator', place: 'Mumbai, India', avatar: review3, quote: 'I finally found shades that work with my undertone. The Satin Luxe Lipstick lasts through a full day of filming.', tag: 'My camera-ready staple.' },
  { name: 'Aisha Dubois', role: 'Skincare expert', place: 'Paris, France', avatar: review4, quote: 'The ingredient lists are clean and purposeful. Radiant Silk Cream repaired my clients’ barriers in two weeks.', tag: 'Skincare that truly respects the skin.' },
  { name: 'Eva Müller', role: 'Beauty lover', place: 'Berlin, Germany', avatar: review5, quote: 'Beautiful packaging, refillable cases and products that actually perform. I’ve replaced half my routine with Astrál.', tag: 'Luxury that feels responsible.' },
]

function Reviews() {
  const [open, setOpen] = useState(0)
  return (
    <section className="bg-surface-50 section-y">
      <div className="container-site">
        <div className="flex flex-col gap-4">
          <Reveal as="p" className="t-eyebrow">Opinions & reviews</Reveal>
          <SplitWords text="What Our Customers Say" className="t-headline-lg" />
        </div>
        <ul className="mt-12 flex flex-col">
          {REVIEWS.map((r, i) => {
            const isOpen = open === i
            return (
              <Reveal
                as="li"
                key={r.name}
                delay={i * 0.06}
                className={i > 0 ? 'border-t border-brand-200' : ''}
                // Mouse users open a review just by hovering; touch users tap.
                onMouseEnter={() => window.matchMedia('(hover: hover) and (pointer: fine)').matches && setOpen(i)}
              >
                <h3>
                  <button
                    type="button"
                    className="flex w-full flex-col gap-3 py-5 text-left sm:flex-row sm:items-center sm:justify-between"
                    aria-expanded={isOpen}
                    aria-controls={`review-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="flex items-center gap-3">
                      <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="grid size-6 place-items-center">
                        <PlusOutline24 strokeWidth={1.5} />
                      </motion.span>
                      <img src={r.avatar} alt="" width="46" height="46" className="size-[46px] rounded-full object-cover" />
                      <span className="t-title-card">{r.name}</span>
                    </span>
                    <span className={`flex items-center gap-3 pl-[82px] text-[15px] font-medium tracking-[-0.09px] sm:pl-0 md:text-eyebrow ${isOpen ? 'text-brand-900' : 'text-text-muted'}`}>
                      {r.role}<span aria-hidden="true">|</span>{r.place}
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`review-${i}`}
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mb-6 flex flex-col items-center gap-6 bg-white p-6 text-center sm:gap-8 md:p-14">
                        <p className="max-w-[739px] text-[19px] leading-normal tracking-[-0.12px] md:text-paragraph-lg">“{r.quote}”</p>
                        <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }} className="h-px w-full max-w-[318px] bg-brand-200" />
                        <p className="text-[19px] leading-normal tracking-[-0.12px] md:text-paragraph-lg">{r.tag}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Blog teaser */

function BlogTeaser() {
  const posts = [
    { slug: 'ethical-beauty', cat: 'Ethical beauty', date: 'Mar 01, 2026', text: "Discover Astrál Beauty's dedication to ethical practices and cruelty-free beauty products.", img: blog1 },
    { slug: 'sustainable-beauty', cat: 'Sustainable beauty', date: 'Feb 18, 2026', text: "Discover how we're embracing sustainability in beauty, from packaging to ingredients.", img: blog2, flip: true },
  ]
  return (
    <section className="bg-white section-y">
      <div className="container-site">
        <div className="flex flex-col gap-4">
          <Reveal as="p" className="t-eyebrow">Beauty news</Reveal>
          <SplitWords text="Visit Our Beauty Blog" className="t-headline-lg text-ink-900" />
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-12">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.12}>
              <Link to={`/blog/${p.slug}`} className="group flex h-full flex-col gap-8 bg-surface-50 p-6 md:p-8">
                <span className="flex items-center gap-3 text-[16px] font-medium tracking-[-0.09px] md:text-eyebrow">
                  {p.cat}<span aria-hidden="true">|</span>{p.date}
                </span>
                <span className="max-w-[460px] text-[17px] leading-normal tracking-[-0.09px] md:text-eyebrow">{p.text}</span>
                <span className="flex flex-col-reverse gap-6 sm:flex-row sm:items-end sm:justify-between">
                  <span className="flex items-center gap-1 t-button-lg">
                    Learn more
                    <ArrowUpRightOutline24 className="transition-transform duration-500 group-hover:rotate-45" strokeWidth={1.5} />
                  </span>
                  <span className="block h-[200px] w-full overflow-hidden sm:h-[280px] sm:w-[60%] sm:max-w-[399px]">
                    <Parallax speed={0.05} className="h-[120%] w-full">
                      <img src={p.img} alt="" loading="lazy" className={`h-full w-full object-cover object-[50%_25%] transition-transform duration-[1.2s] group-hover:scale-105 ${p.flip ? '-scale-x-100 group-hover:-scale-x-105' : ''}`} />
                    </Parallax>
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

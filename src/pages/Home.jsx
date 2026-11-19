import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { BESTSELLERS } from '../data/products.js'
import { useDocumentTitle } from '../lib/utils.js'
import ProductCard from '../components/ProductCard.jsx'
import { CountUp, EASE, Parallax, ParallaxImage, Reveal, SplitWords } from '../components/motion.jsx'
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
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [desktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const mainY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const mainRotate = useTransform(scrollYProgress, [0, 1], [-8.67, -2])
  const smallY = useTransform(scrollYProgress, [0, 1], [0, -320])
  const smallRotate = useTransform(scrollYProgress, [0, 1], [10, 24])
  const wordY = useTransform(scrollYProgress, [0, 1], [0, 220])
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  // Pointer parallax (mouse / trackpad only — never on touch).
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 80, damping: 20 })
  const sy = useSpring(my, { stiffness: 80, damping: 20 })
  const tiltX = useTransform(sx, (v) => v * 18)
  const tiltY = useTransform(sy, (v) => v * 14)
  const tiltXInv = useTransform(sx, (v) => v * -30)
  const tiltYInv = useTransform(sy, (v) => v * -24)
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const intro = (delay) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, ease: EASE, delay } })

  return (
    <section ref={ref} onPointerMove={onPointerMove} className="relative overflow-hidden bg-brand-100" aria-label="Astrá — Redefining beauty standards">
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
              See Our Product Range
              <ArrowUpRightOutline24 className="size-[18px] transition-transform duration-500 group-hover:rotate-45" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Happy customers */}
        <motion.div {...intro(0.8)} className="relative z-10 order-last mt-8 mb-6 flex flex-col items-center gap-2 lg:absolute lg:top-[531px] lg:left-8 min-[1366px]:left-0 lg:m-0 lg:w-[209px] lg:items-start">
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
          <p className="t-body-md">99% Happy Customers</p>
        </motion.div>

        {/* Image stack */}
        <div className="relative mt-10 h-[400px] w-full max-w-[420px] sm:h-[470px] lg:static lg:mt-0 lg:h-auto lg:max-w-none">
          <motion.div
            style={{ x: tiltXInv, y: tiltYInv }}
            className="absolute top-0 left-0 z-30 h-[130px] w-[106px] sm:h-[150px] sm:w-[124px] lg:top-[132px] lg:left-[110px] lg:h-[180px] lg:w-[148px]"
          >
            <motion.div style={{ y: reduce ? 0 : smallY, rotate: smallRotate }} className="h-full w-full">
              <motion.img
                src={heroSmall}
                alt="Smiling woman holding a jar of Astrá cream"
                fetchPriority="high"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: EASE, delay: 0.4 }}
                className="h-full w-full object-cover shadow-[0_20px_40px_-20px_rgba(69,48,48,0.5)]"
              />
            </motion.div>
          </motion.div>
          <motion.div
            style={{ x: tiltX, y: tiltY }}
            className="absolute top-6 left-1/2 z-20 -ml-[130px] h-[340px] w-[260px] sm:-ml-[150px] sm:h-[400px] sm:w-[300px] lg:top-[422px] lg:-ml-[198px] lg:h-[458px] lg:w-[396px]"
          >
            <motion.div style={{ y: reduce ? 0 : mainY, rotate: mainRotate }} className="h-full w-full">
              <motion.img
                src={heroMain}
                alt="Woman applying an Astrá serum to her glowing skin"
                fetchPriority="high"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.25 }}
                className="h-full w-full object-cover shadow-[0_40px_80px_-30px_rgba(69,48,48,0.55)]"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Giant wordmark */}
      <motion.div
        aria-hidden="true"
        style={{ y: reduce || !desktop ? 0 : wordY }}
        className="pointer-events-none relative z-0 -mb-[9vw] flex justify-center overflow-hidden leading-none lg:absolute lg:inset-x-0 lg:top-[543px] lg:mt-0"
      >
        <p className="flex text-[min(47.5vw,684px)] leading-[0.82] font-medium tracking-[-0.025em] text-brand-900 lg:leading-none">
          {'Astrá'.split('').map((ch, i) => (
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
  )
}

/* ------------------------------------------------------------------ Welcome + image strip */

function ScrollFillText({ dark, soft }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = [...dark.split(' ').map((w) => [w, true]), ...soft.split(' ').map((w) => [w, false])]
  return (
    <p ref={ref} className="t-subtitle w-full max-w-[648px] text-ink-900">
      {words.map(([w, isDark], i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} dark={isDark}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range, dark }) {
  const opacity = useTransform(progress, range, [0.15, dark ? 1 : 0.5])
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </>
  )
}

function Welcome() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['6%', '-12%'])
  const strip = [
    [strip1, 'small'], [strip2, 'small'], [strip3, 'small'], [strip4, 'big'], [strip5, 'small'], [strip6, 'small'], [strip7, 'small'],
  ]
  return (
    <section ref={ref} className="overflow-hidden bg-white section-y">
      <div className="container-site flex flex-col gap-8 md:flex-row md:justify-between">
        <Reveal as="p" className="t-eyebrow text-ink-900">Welcome to Astrá</Reveal>
        <div className="flex flex-col items-start gap-8 md:w-[648px]">
          <ScrollFillText
            dark="At Astrá, we see makeup as a tool"
            soft="for self-expression and creativity. We're here to help you explore and enhance your natural beauty."
          />
          <Reveal><Link to="/about" className="btn-soft">Our Foundation</Link></Reveal>
        </div>
      </div>

      <motion.div style={{ x }} className="mt-12 flex w-max items-start gap-4 pl-4 md:gap-8 lg:-ml-[300px]">
        {strip.map(([src, size], i) => (
          <motion.div
            key={i}
            className={
              size === 'big'
                ? 'h-[300px] w-[284px] shrink-0 md:h-[460px] md:w-[435px] xl:h-[555px] xl:w-[525px]'
                : 'h-[210px] w-[200px] shrink-0 md:h-[320px] md:w-[306px] xl:h-[386px] xl:w-[370px]'
            }
            initial={{ opacity: 0, y: 80 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.1, ease: EASE, delay: Math.abs(3 - i) * 0.08 }}
          >
            <ParallaxImage src={src} strength={8} reveal={false} className="h-full w-full" alt={size === 'big' ? 'Woman with a towel wrap applying a pink face mask' : ''} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

/* ------------------------------------------------------------------ Explore by product */

function ExploreByProduct() {
  const cats = [
    ['Elegant Foundation', catFoundation, '/shop?category=makeup'],
    ['Minimalist Skincare', catSkincare, '/shop?category=skincare'],
    ['Foundations & Mascaras', catBases, '/shop?category=makeup'],
  ]
  return (
    <section className="bg-surface-50 section-y">
      <div className="container-site">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-[740px] flex-col gap-4">
            <Reveal as="p" className="t-eyebrow">Explore by Product</Reveal>
            <SplitWords text="Discover Our Exclusive Makeup And Skincare Lines." className="t-headline-lg" />
          </div>
          <Reveal className="shrink-0"><Link to="/shop" className="btn-outline">View All Products</Link></Reveal>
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
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-18%', '18%'])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.3, 1.15, 1.3])
  const textY = useTransform(scrollYProgress, [0, 1], [80, -80])
  return (
    <section ref={ref} className="relative flex h-[620px] items-center justify-center overflow-hidden md:h-[700px] lg:h-[calc(393px+25vw)] lg:max-h-[1000px]">
      <motion.img src={elevate} alt="" aria-hidden="true" loading="lazy" style={{ y, scale }} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-scrim" />
      <motion.div style={{ y: textY }} className="relative z-10 flex flex-col items-center gap-8 px-4 text-center text-white">
        <div className="flex flex-col items-center gap-6">
          <SplitWords text="Your Beauty, Elevated" className="t-display-xl" />
          <Reveal as="p" delay={0.2} className="max-w-[569px] t-paragraph-lg">
            Creating beauty essentials with a focus on quality, innovation and elegance
          </Reveal>
        </div>
        <Reveal delay={0.35}><Link to="/about" className="btn-soft">Our Identity</Link></Reveal>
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
            <SplitWords text="Find Your Ideal Beauty Regimen At Astrá" className="t-headline-lg max-w-[589px] text-ink-900" />
            <Reveal as="p" className="t-body-lg text-ink-muted">
              Astrá’s vision is to set new standards in the beauty industry through innovative, eco-friendly methods —
              expanding our influence to drive positive change in cosmetics and beyond.
            </Reveal>
            <Reveal delay={0.1}><Link to="/about#values" className="btn-soft">Our Guiding Principles</Link></Reveal>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:max-w-[646px]">
            <Reveal className="flex flex-col gap-2 bg-surface-50 p-5 sm:p-6">
              <p className="t-stat text-ink-900"><CountUp to={95} suffix="%" /></p>
              <p className="text-[16px] leading-tight tracking-[-0.09px] text-ink-muted sm:text-eyebrow">Customer Satisfaction Score</p>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col gap-2 bg-surface-50 p-5 sm:p-6">
              <p className="t-stat text-ink-900"><CountUp to={2.5} decimals={1} suffix="m" /></p>
              <p className="text-[16px] leading-tight tracking-[-0.09px] text-ink-muted sm:text-eyebrow">Social Media Fans</p>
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
    [TruckOutline24, 'Global Delivery', 'Free shipping on orders over $50'],
    [ShieldLockOutline24, 'Secure Payments', 'Encrypted, secure transactions'],
    [HandHoldingCoinOutline24, 'Guaranteed Authenticity', 'Hassle-free returns within 14 days'],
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
            <Reveal as="p" className="t-eyebrow">Bestselling Collection</Reveal>
            <SplitWords text="Our Products" className="t-headline-lg" />
          </div>
          <Reveal><Link to="/shop" className="btn-outline normal-case">Explore All Products</Link></Reveal>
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

function Latest() {
  const rows = [
    { img: latestMakeup, alt: 'Smiling woman holding a pink Astrá moisturiser', eyebrow: 'Latest in Makeup', title: 'Unleash Your Inner Artist', text: 'Discover the latest makeup releases, perfect for expressing your unique style.', to: '/shop?category=makeup' },
    { img: latestSkin, alt: 'Woman in a bathrobe holding an Astrá body lotion', eyebrow: 'Latest in Skincare', title: 'Reveal Your Best Skin', text: 'Explore our innovative skincare line, designed for a radiant, healthy you.', to: '/shop?category=skincare', flip: true },
  ]
  return (
    <section className="bg-white section-y">
      <div className="container-site flex flex-col gap-6">
        {rows.map((r) => (
          <div key={r.title} className={`grid gap-6 md:grid-cols-2 ${r.flip ? 'md:[&>*:first-child]:order-2' : ''}`}>
            <ParallaxImage src={r.img} alt={r.alt} className="aspect-square w-full" strength={10} />
            <div className="flex aspect-square flex-col items-center justify-center gap-[25px] bg-surface-50 px-6 text-center text-brand-900 max-md:aspect-auto max-md:py-16">
              <div className="flex flex-col items-center gap-4">
                <Reveal as="p" className="t-caption">{r.eyebrow}</Reveal>
                <SplitWords text={r.title} className="t-headline-lg" />
                <Reveal as="p" delay={0.15} className="max-w-[384px] text-body-md leading-normal tracking-body">{r.text}</Reveal>
              </div>
              <Reveal delay={0.25}><Link to={r.to} className="btn-soft">View Our Products</Link></Reveal>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Reviews accordion */

const REVIEWS = [
  { name: 'Chloe Bennett', role: 'Makeup Artist', place: 'Miami, USA', avatar: review1, quote: 'Astrá Beauty products are a game changer! The quality and pigment are unmatched. I recommend them to all my clients.', tag: 'A must-have in every makeup kit!' },
  { name: 'David Lee', role: 'Beauty Editor', place: 'London, UK', avatar: review2, quote: 'Rarely does a new brand get textures this right on the first try. The Luminous Foundation photographs beautifully and wears even better.', tag: 'Editorial-grade formulas at an honest price.' },
  { name: 'Priya Sharma', role: 'Content Creator', place: 'Mumbai, India', avatar: review3, quote: 'I finally found shades that work with my undertone. The Satin Luxe Lipstick lasts through a full day of filming.', tag: 'My camera-ready staple.' },
  { name: 'Aisha Dubois', role: 'Skincare Expert', place: 'Paris, France', avatar: review4, quote: 'The ingredient lists are clean and purposeful. Radiant Silk Cream repaired my clients’ barriers in two weeks.', tag: 'Skincare that truly respects the skin.' },
  { name: 'Eva Müller', role: 'Beauty Lover', place: 'Berlin, Germany', avatar: review5, quote: 'Beautiful packaging, refillable cases and products that actually perform. I’ve replaced half my routine with Astrá.', tag: 'Luxury that feels responsible.' },
]

function Reviews() {
  const [open, setOpen] = useState(0)
  return (
    <section className="bg-surface-50 section-y">
      <div className="container-site">
        <div className="flex flex-col gap-4">
          <Reveal as="p" className="t-eyebrow">Opinions & Reviews</Reveal>
          <SplitWords text="What Our Customers Say" className="t-headline-lg" />
        </div>
        <ul className="mt-12 flex flex-col">
          {REVIEWS.map((r, i) => {
            const isOpen = open === i
            return (
              <Reveal as="li" key={r.name} delay={i * 0.06} className={i > 0 ? 'border-t border-brand-200' : ''}>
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
    { slug: 'ethical-beauty', cat: 'Ethical Beauty', date: 'Mar 01, 2026', text: "Discover Astrá Beauty's dedication to ethical practices and cruelty-free beauty products.", img: blog1 },
    { slug: 'sustainable-beauty', cat: 'Sustainable Beauty', date: 'Feb 18, 2026', text: "Discover how we're embracing sustainability in beauty, from packaging to ingredients.", img: blog2, flip: true },
  ]
  return (
    <section className="bg-white section-y">
      <div className="container-site">
        <div className="flex flex-col gap-4">
          <Reveal as="p" className="t-eyebrow">Beauty News</Reveal>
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
                    Learn More
                    <ArrowUpRightOutline24 className="transition-transform duration-500 group-hover:rotate-45" strokeWidth={1.5} />
                  </span>
                  <span className="block h-[200px] w-full overflow-hidden sm:h-[229px] sm:w-[60%] sm:max-w-[399px]">
                    <Parallax speed={0.05} className="h-[120%] w-full">
                      <img src={p.img} alt="" loading="lazy" className={`h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105 ${p.flip ? '-scale-x-100 group-hover:-scale-x-105' : ''}`} />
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

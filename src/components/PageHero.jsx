import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { EASE, ParallaxImage, Reveal, SplitWords, useParallaxOn } from './motion.jsx'

export function Breadcrumbs({ items, light = false }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[14px] ${light ? 'text-white/80' : 'text-text-muted'}`}>
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className="link-underline">Home</Link></li>
        {items.map(([label, to]) => (
          <li key={label} className="flex items-center gap-2">
            <span aria-hidden="true">/</span>
            {to ? <Link to={to} className="link-underline">{label}</Link> : <span aria-current="page" className={light ? 'text-white' : 'text-brand-900'}>{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Full-bleed parallax banner with a centred title (Elevate-section style). */
export function BannerHero({ image, alt = '', eyebrow, title, text, crumbs = [], children, imagePosition = 'center' }) {
  const ref = useRef(null)
  const on = useParallaxOn()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1.25])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  return (
    <section ref={ref} className="relative flex h-[520px] items-end overflow-hidden md:h-[600px] xl:h-[680px]">
      <motion.img
        src={image}
        alt={alt}
        fetchPriority="high"
        style={{ objectPosition: imagePosition, ...(on ? { y, scale } : {}) }}
        initial={{ clipPath: 'inset(12% 8% 12% 8%)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: 1.4, ease: EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-brand-900/20 to-transparent" />
      <motion.div style={on ? { y: textY, opacity } : undefined} className="container-site relative z-10 pb-12 text-white md:pb-16">
        <Breadcrumbs items={crumbs} light />
        {eyebrow && <Reveal as="p" className="mt-6 t-eyebrow">{eyebrow}</Reveal>}
        <SplitWords as="h1" inView={false} delay={0.3} text={title} className="mt-3 max-w-[900px] t-display-xl" />
        {text && <Reveal as="p" delay={0.5} className="mt-5 max-w-[560px] t-paragraph-sm text-white/90">{text}</Reveal>}
        {children}
      </motion.div>
    </section>
  )
}

/** Split hero on the blush background: copy left, tall parallax image right. */
export function SplitHero({ image, alt = '', eyebrow, title, text, crumbs = [], children, tall = false }) {
  return (
    <section className="overflow-hidden bg-brand-100">
      <div className="container-site grid items-end gap-10 pt-10 pb-12 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-[60px]">
        <div className="flex flex-col gap-6 lg:pb-10">
          <Breadcrumbs items={crumbs} />
          {eyebrow && <Reveal as="p" className="t-eyebrow">{eyebrow}</Reveal>}
          <SplitWords as="h1" inView={false} delay={0.2} text={title} className="t-display-md" />
          {text && <Reveal as="p" delay={0.4} className="max-w-[520px] t-paragraph-sm text-text-muted">{text}</Reveal>}
          {children}
        </div>
        <motion.div initial={{ rotate: 4, opacity: 0, y: 60 }} animate={{ rotate: -3, opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EASE, delay: 0.2 }}>
          <ParallaxImage src={image} alt={alt} eager reveal={false} anchor="top" className={`w-full shadow-[0_40px_80px_-30px_rgba(69,48,48,0.5)] ${tall ? 'mx-auto h-[440px] max-w-[460px] sm:h-[580px] lg:h-[640px] lg:max-w-none' : 'h-[380px] sm:h-[480px] lg:h-[560px]'}`} strength={tall ? 6 : 10} />
        </motion.div>
      </div>
    </section>
  )
}

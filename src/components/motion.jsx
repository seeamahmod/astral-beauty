import { useRef, useSyncExternalStore } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

export const EASE = [0.16, 1, 0.3, 1]

// Parallax runs only on desktop browsers: a large screen with a mouse/trackpad.
// Phones and tablets get the static design.
const DESKTOP_QUERY = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
const subscribe = (cb) => {
  const mq = window.matchMedia(DESKTOP_QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getDesktop = () => window.matchMedia(DESKTOP_QUERY).matches

/** True when scroll/pointer parallax should run (desktop + motion allowed). */
export function useParallaxOn() {
  const desktop = useSyncExternalStore(subscribe, getDesktop, () => false)
  const reduce = useReducedMotion()
  return desktop && !reduce
}

/** Fades + lifts children into view once. */
export function Reveal({ children, delay = 0, y = 40, className, as = 'div', amount = 0.2, ...rest }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  )
}

/** Splits a heading into words that rise from a mask, staggered. */
export function SplitWords({ text, className, as = 'h2', delay = 0, stagger = 0.06, inView = true }) {
  const Comp = motion[as]
  const words = text.split(' ')
  const anim = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.5 } }
    : { initial: 'hidden', animate: 'show' }
  return (
    <Comp className={className} {...anim} transition={{ staggerChildren: stagger, delayChildren: delay }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="-mr-[0.1em] inline-block overflow-hidden pr-[0.1em] pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block will-change-transform"
            variants={{ hidden: { y: '110%', rotate: 4 }, show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: EASE } } }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Comp>
  )
}

/** Moves children on the Y axis as the element scrolls through the viewport. */
export function Parallax({ children, speed = 0.15, className, style }) {
  const ref = useRef(null)
  const on = useParallaxOn()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const range = speed * 300
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [range, -range]), { stiffness: 120, damping: 30, mass: 0.4 })
  return (
    <motion.div ref={ref} className={className} style={{ ...style, y: on ? y : 0 }}>
      {children}
    </motion.div>
  )
}

/** An image that drifts inside its clipped frame while scrolling, with a curtain reveal. */
export function ParallaxImage({ src, alt = '', className = '', imgClassName = '', strength = 12, reveal = true, eager = false }) {
  const ref = useRef(null)
  const on = useParallaxOn()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`])
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={reveal ? { clipPath: 'inset(100% 0 0 0)' } : false}
      whileInView={reveal ? { clipPath: 'inset(0% 0 0 0)' } : undefined}
      viewport={{ once: true, amount: 0, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 1.2, ease: EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
        style={on ? { y, scale: 1 + (strength * 2.2) / 100 } : undefined}
        className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
      />
    </motion.div>
  )
}

/** Counts up from 0 when in view. */
export function CountUp({ to, decimals = 0, suffix = '' }) {
  return (
    <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
      <Counter to={to} decimals={decimals} suffix={suffix} />
    </motion.span>
  )
}

function Counter({ to, decimals, suffix }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const value = useTransform(scrollYProgress, [0, 1], [0, to], { clamp: true })
  const text = useTransform(value, (v) => v.toFixed(decimals) + suffix)
  return <motion.span ref={ref}>{text}</motion.span>
}

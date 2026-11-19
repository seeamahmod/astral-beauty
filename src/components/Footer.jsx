import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { postJson, EMAIL_RE } from '../lib/utils.js'
import { Parallax, Reveal, EASE, useParallaxOn } from './motion.jsx'
import { FacebookGlyph32, InstagramGlyph32, LocationOutline24, XTwitterGlyph32, YoutubeGlyph32, CheckOutline24 } from './icons'
import store from '../assets/home/footer-store.webp'

const SOCIAL = [
  ['Instagram', InstagramGlyph32],
  ['Facebook', FacebookGlyph32],
  ['X (Twitter)', XTwitterGlyph32],
  ['YouTube', YoutubeGlyph32],
]

const PAGES = [
  ['/about', 'About us'],
  ['/shop', 'Categories'],
  ['/shop', 'Shop'],
  ['/blog', 'Blog'],
  ['/contact', 'Contact us'],
]
const HELP = [
  ['/track', 'Track order'],
  ['/faq', 'FAQ'],
  ['/privacy', 'Privacy policy'],
  ['/shipping', 'Shipping & returns'],
  ['/terms', 'Terms & conditions'],
  ['/license', 'License'],
]

export default function Footer() {
  return (
    <footer className="print:hidden">
      <InstagramBand />
      <div className="flex flex-col lg:flex-row">
        <div className="flex flex-1 flex-col gap-16 bg-brand-900 px-4 py-14 sm:px-6 md:p-12 lg:gap-[116px] xl:p-[60px]">
          <div className="flex flex-col gap-12 md:flex-row md:items-start md:gap-10 lg:flex-col xl:flex-row">
            <Reveal className="flex w-full max-w-[263px] shrink-0 flex-col gap-[21px]">
              <div className="h-[296px] w-full overflow-hidden">
                <Parallax speed={0.06} className="h-[115%] w-full">
                  <img src={store} alt="The Astrál flagship store" loading="lazy" className="h-full w-full object-cover" />
                </Parallax>
              </div>
              <Link to="/404" className="flex w-fit items-center gap-1.5 text-paragraph-sm leading-none font-medium tracking-[-0.1px] text-white">
                <LocationOutline24 strokeWidth={1.5} />
                <span className="link-underline">Visit our store</span>
              </Link>
            </Reveal>

            <div className="grid w-full min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[1fr_1fr_auto]">
              <FooterCol title="Pages" items={PAGES} />
              <FooterCol title="Help" items={HELP} />
              <div className="col-span-2 flex flex-col gap-6 sm:col-span-1">
                <p className="text-paragraph-sm leading-none font-medium tracking-[-0.1px] text-white">Contact</p>
                <p className="t-body-md leading-none text-on-dark-muted">(503) 338-2573</p>
                <Link to="/404" className="t-body-md w-fit leading-snug [overflow-wrap:anywhere] text-on-dark-muted transition-colors hover:text-white"><span className="link-underline">help@astralbeauty.com</span></Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="t-body-md leading-none font-medium text-on-dark-muted">Designed by SeeamAhmod</p>
            <ul className="flex gap-2">
              {SOCIAL.map(([label, Icon]) => (
                <li key={label}>
                  <Link to="/404" aria-label={label}
                    className="grid size-10 place-items-center rounded-social bg-brand-700 text-white transition-transform duration-300 hover:-translate-y-1 hover:bg-brand-300 hover:text-brand-900"
                  >
                    <Icon className="size-[18px]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-16 bg-brand-200 px-4 py-14 sm:px-6 md:p-12 lg:w-[420px] xl:w-[552px] xl:p-[60px]">
          <Newsletter />
          <p className="t-body-md text-brand-900">©{new Date().getFullYear()} SeeamAhmod</p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, items }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-paragraph-sm leading-none font-medium tracking-[-0.1px] text-white">{title}</p>
      <ul className="flex flex-col gap-6">
        {items.map(([to, label]) => (
          <li key={label}>
            <Link to={to} className="t-body-md leading-none text-on-dark-muted transition-colors hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [state, setState] = useState({ status: 'idle', message: '' })

  async function onSubmit(e) {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) return setState({ status: 'error', message: 'Please enter a valid email address.' })
    setState({ status: 'loading', message: '' })
    const res = await postJson('/api/newsletter', { email: email.trim(), website })
    if (res.ok) {
      setEmail('')
      setState({ status: 'success', message: "You're on the list. Welcome to Astrál!" })
    } else {
      setState({ status: 'error', message: res.data?.errors?.email || res.data?.error || 'Something went wrong. Please try again.' })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="t-title-card">Stay informed</p>
        <p className="t-body-md text-text-muted">Get the latest on new products, exclusive offers and expert beauty tips.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="nl-email" className="sr-only">Email address</label>
        <input
          id="nl-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          aria-invalid={state.status === 'error'}
          aria-describedby="nl-msg"
          className="h-14 w-full min-w-0 shrink-0 bg-brand-300 sm:w-auto sm:flex-1 px-5 text-[18px] tracking-[-0.09px] text-brand-900 outline-none placeholder:text-white focus:ring-2 focus:ring-brand-900"
        />
        <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
        <button type="submit" disabled={state.status === 'loading'} className="btn h-14 bg-brand-900 text-[18px] font-medium text-white hover:bg-brand-700">
          {state.status === 'loading' ? 'Joining…' : state.status === 'success' ? <CheckOutline24 /> : 'Join'}
        </button>
      </form>
      <p id="nl-msg" role="status" className={`min-h-6 text-[15px] ${state.status === 'error' ? 'text-error' : 'text-success'}`}>
        {state.message}
      </p>
    </div>
  )
}

const INSTA = Object.values(import.meta.glob('../assets/home/insta-*.webp', { eager: true, import: 'default' }))

function InstagramBand() {
  const ref = useRef(null)
  const trackRef = useRef(null)
  const [dist, setDist] = useState(0)
  const on = useParallaxOn()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const raw = useTransform(scrollYProgress, [0, 1], [0, -dist])
  const x = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 })

  // How far the track must travel so the last photo ends flush with the right edge.
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current
      if (!track) return
      setDist(Math.max(0, track.scrollWidth - track.parentElement.clientWidth))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  return (
    <section ref={ref} aria-label="Follow us on Instagram" className="relative flex flex-col overflow-hidden bg-surface-50 md:flex-row">
      <div className="z-10 flex shrink-0 flex-col items-center justify-center gap-4 bg-surface-50 px-5 py-14 text-center md:min-h-[446px] md:w-[360px] md:py-0">
        <span className="text-[32px] leading-none font-medium tracking-[-0.2px] md:text-headline-sm">Follow us on<br />Instagram</span>
        <InstagramGlyph32 className="size-7" />
      </div>
      {/* Desktop: the row slides left with the page. Phones/tablets: swipe it. */}
      <div className={`min-w-0 flex-1 ${on ? 'overflow-hidden' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto'}`}>
        <motion.div ref={trackRef} style={on ? { x } : undefined} className="flex w-max">
          {INSTA.map((src, i) => (
            <div key={i} className="group relative h-[300px] w-[240px] shrink-0 snap-start overflow-hidden sm:h-[380px] sm:w-[306px] md:h-[446px] md:w-[360px]">
              <motion.img
                src={src}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                initial={{ opacity: 0, scale: 1.08 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.1, ease: EASE, delay: Math.min(i, 3) * 0.1 }}
              />
              <span className="absolute inset-0 grid place-items-center bg-brand-900/40 text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <InstagramGlyph32 className="size-8" />
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

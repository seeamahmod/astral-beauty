import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { postJson, EMAIL_RE } from '../lib/utils.js'
import { Parallax, Reveal, EASE } from './motion.jsx'
import { FacebookGlyph32, InstagramGlyph32, LocationOutline24, XTwitterGlyph32, YoutubeGlyph32, CheckOutline24 } from './icons'
import insta1 from '../assets/home/insta-1.webp'
import insta2 from '../assets/home/insta-2.webp'
import insta3 from '../assets/home/insta-3.webp'
import store from '../assets/home/footer-store.webp'

const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/', InstagramGlyph32],
  ['Facebook', 'https://www.facebook.com/', FacebookGlyph32],
  ['X (Twitter)', 'https://x.com/', XTwitterGlyph32],
  ['YouTube', 'https://www.youtube.com/', YoutubeGlyph32],
]

const PAGES = [
  ['/about', 'About Us'],
  ['/shop', 'Categories'],
  ['/shop', 'Shop'],
  ['/blog', 'Blog'],
  ['/contact', 'Contact Us'],
]
const HELP = [
  ['/faq', 'FAQ'],
  ['/privacy', 'Privacy Policy'],
  ['/shipping', 'Shipping & Returns'],
  ['/terms', 'Terms & Conditions'],
  ['/license', 'License'],
]

export default function Footer() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  return (
    <footer>
      {isHome && <InstagramBand />}
      <div className="flex flex-col lg:flex-row">
        <div className="flex flex-1 flex-col gap-16 bg-brand-900 px-4 py-14 sm:px-6 md:p-12 lg:gap-[116px] xl:p-[60px]">
          <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
            <Reveal className="flex w-full max-w-[263px] flex-col gap-5">
              {isHome ? (
                <div className="h-[296px] w-full overflow-hidden">
                  <Parallax speed={0.06} className="h-[115%] w-full">
                    <img src={store} alt="The Astrá flagship store" loading="lazy" className="h-full w-full object-cover" />
                  </Parallax>
                </div>
              ) : (
                <div className="flex h-[180px] w-full flex-col justify-end bg-brand-700 p-6 text-white">
                  <p className="text-[15px] text-on-dark-muted">Flagship store</p>
                  <p className="mt-2 t-title-product leading-snug">214 Mercer Street<br />New York, NY 10012</p>
                </div>
              )}
              <a
                href="https://maps.google.com/?q=214+Mercer+Street+New+York"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-paragraph-sm leading-none font-medium tracking-[-0.1px] text-white"
              >
                <LocationOutline24 strokeWidth={1.5} />
                <span className="link-underline">Visit Our Store</span>
              </a>
            </Reveal>

            <div className="grid w-full grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:max-w-[460px]">
              <FooterCol title="Pages" items={PAGES} />
              <FooterCol title="Help" items={HELP} />
              <div className="col-span-2 flex flex-col gap-6 sm:col-span-1">
                <p className="text-paragraph-sm leading-none font-medium tracking-[-0.1px] text-white">Contact</p>
                <a href="tel:+15033382573" className="t-body-md leading-none text-on-dark-muted transition-colors hover:text-white">(503) 338-2573</a>
                <a href="mailto:hello@astrabeauty.com" className="t-body-md leading-snug [overflow-wrap:anywhere] text-on-dark-muted transition-colors hover:text-white">hello@astrabeauty.com</a>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="t-body-md leading-none font-medium text-on-dark-muted">Designed by SeeamAhmod</p>
            <ul className="flex gap-2">
              {SOCIAL.map(([label, href, Icon]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-10 place-items-center rounded-social bg-brand-700 text-white transition-transform duration-300 hover:-translate-y-1 hover:bg-brand-300 hover:text-brand-900"
                  >
                    <Icon className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-16 bg-brand-200 px-4 py-14 sm:px-6 md:p-12 lg:w-[552px] xl:p-[60px]">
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
      setState({ status: 'success', message: "You're on the list. Welcome to Astrá!" })
    } else {
      setState({ status: 'error', message: res.data?.errors?.email || res.data?.error || 'Something went wrong. Please try again.' })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="t-title-card">Stay Informed</p>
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
          placeholder="Email Address"
          aria-invalid={state.status === 'error'}
          aria-describedby="nl-msg"
          className="h-14 min-w-0 flex-1 bg-brand-300 px-5 text-[18px] tracking-[-0.09px] text-brand-900 outline-none placeholder:text-white focus:ring-2 focus:ring-brand-900"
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

function InstagramBand() {
  const tiles = [insta1, insta2, insta3]
  return (
    <section aria-label="Follow us on Instagram" className="grid grid-cols-2 md:grid-cols-4">
      <a
        href="https://www.instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="group col-span-2 flex aspect-[2/1] flex-col items-center justify-center gap-4 bg-surface-50 px-5 text-center md:col-span-1 md:aspect-auto md:min-h-[446px]"
      >
        <span className="text-[32px] leading-none font-medium tracking-[-0.2px] md:text-headline-sm">Follow Us On<br />Instagram</span>
        <InstagramGlyph32 className="size-7 transition-transform duration-500 group-hover:rotate-12" />
      </a>
      {tiles.map((src, i) => (
        <motion.a
          key={i}
          href="https://www.instagram.com/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open our Instagram"
          className={`group relative aspect-[360/446] overflow-hidden ${i === 2 ? 'col-span-2 aspect-[2/1] md:col-span-1 md:aspect-[360/446]' : ''}`}
          initial={{ opacity: 0, scale: 1.08 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, ease: EASE, delay: i * 0.12 }}
        >
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110" />
          <span className="absolute inset-0 grid place-items-center bg-brand-900/40 text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <InstagramGlyph32 className="size-8" />
          </span>
        </motion.a>
      ))}
    </section>
  )
}

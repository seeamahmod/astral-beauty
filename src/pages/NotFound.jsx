import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDocumentTitle } from '../lib/utils.js'
import { EASE, Parallax } from '../components/motion.jsx'
import img from '../assets/inner/notfound.webp'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-brand-100 py-20">
      <Parallax speed={0.15} className="absolute inset-y-0 right-0 hidden w-[42%] lg:block">
        <img src={img} alt="" className="h-[120%] w-full object-cover" />
      </Parallax>
      <div className="container-site relative">
        <motion.p initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.2, ease: EASE }} className="text-[38vw] leading-[0.8] font-medium tracking-[-0.04em] text-brand-900/10 lg:text-[320px]" aria-hidden="true">
          404
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.9, ease: EASE }} className="mt-6 flex max-w-lg flex-col items-start gap-6">
          <h1 className="t-display-md">This Page Took A Beauty Nap</h1>
          <p className="t-paragraph-sm text-text-muted">The page you’re looking for doesn’t exist or has moved. Let’s get you back to something lovely.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/" className="btn-dark">Back Home</Link>
            <Link to="/shop" className="btn-outline">Shop Products</Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

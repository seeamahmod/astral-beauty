import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { POSTS, formatDate } from '../data/blog.js'
import { useDocumentTitle } from '../lib/utils.js'
import { BannerHero } from '../components/PageHero.jsx'
import { EASE, ParallaxImage, Reveal } from '../components/motion.jsx'
import { ArrowUpRightOutline24 } from '../components/icons'
import heroImg from '../assets/inner/blog-hero.webp'

export default function Blog() {
  useDocumentTitle('Beauty Journal')
  const cats = ['All', ...new Set(POSTS.map((p) => p.category))]
  const [cat, setCat] = useState('All')
  const [featured, ...others] = POSTS
  const list = cat === 'All' ? others : POSTS.filter((p) => p.category === cat)

  return (
    <>
      <BannerHero
        imagePosition="center top"
        image={heroImg}
        alt="Smiling woman in a towel applying face cream"
        eyebrow="Beauty news"
        title="The Astrál Journal"
        text="Expert skincare guides, makeup tips and stories from behind the scenes."
        crumbs={[['Journal']]}
      />

      {cat === 'All' && (
        <section className="bg-white pt-16 md:pt-24">
          <div className="container-site">
            <Link to={`/blog/${featured.slug}`} className="group grid gap-8 bg-surface-50 p-5 md:p-8 lg:grid-cols-2 lg:items-center lg:gap-14">
              <ParallaxImage src={featured.cover} alt="" className="aspect-[4/3] w-full" strength={10} anchor="top" />
              <div className="flex flex-col gap-6">
                <Reveal as="p" className="t-caption text-text-muted">Featured · {featured.category} · {formatDate(featured.date)}</Reveal>
                <Reveal as="h2" className="t-headline-lg">{featured.title}</Reveal>
                <Reveal as="p" className="t-body-lg text-ink-muted">{featured.excerpt}</Reveal>
                <Reveal className="flex items-center gap-1 t-button-lg">
                  Read article <ArrowUpRightOutline24 className="transition-transform duration-500 group-hover:rotate-45" strokeWidth={1.5} />
                </Reveal>
              </div>
            </Link>
          </div>
        </section>
      )}

      <section className="bg-white section-y">
        <div className="container-site">
          <div className="no-scrollbar -mx-4 mb-10 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter articles">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cat === c}
                onClick={() => setCat(c)}
                className={`h-11 shrink-0 px-5 text-[15px] font-medium uppercase transition-colors ${cat === c ? 'bg-brand-900 text-white' : 'bg-surface-50 hover:bg-brand-100'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <motion.div layout className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.article key={p.slug} layout initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.6, ease: EASE, delay: (i % 3) * 0.08 }}>
                  <Link to={`/blog/${p.slug}`} className="group flex flex-col gap-5">
                    <div className="aspect-[4/5] overflow-hidden bg-surface-50">
                      <img src={p.cover} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                    </div>
                    <p className="flex items-center gap-3 text-[15px] font-medium">{p.category}<span aria-hidden="true">|</span><span className="text-text-muted">{formatDate(p.date)}</span></p>
                    <h2 className="t-title-card leading-snug"><span className="link-underline">{p.title}</span></h2>
                    <p className="t-body-md text-text-muted">{p.excerpt}</p>
                  </Link>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </>
  )
}

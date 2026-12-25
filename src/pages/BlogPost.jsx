import { Link, useParams } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import { getPost, POSTS, formatDate } from '../data/blog.js'
import { useDocumentTitle } from '../lib/utils.js'
import { SplitHero } from '../components/PageHero.jsx'
import { Reveal } from '../components/motion.jsx'
import { ArrowLeftOutline24, ArrowRightOutline24 } from '../components/icons'
import NotFound from './NotFound.jsx'

export default function BlogPost() {
  const { slug } = useParams()
  const post = getPost(slug)
  useDocumentTitle(post?.title || 'Article not found')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  if (!post) return <NotFound />

  const idx = POSTS.indexOf(post)
  const next = POSTS[(idx + 1) % POSTS.length]

  return (
    <>
      <SplitHero tall image={post.cover} alt="" eyebrow={`${post.category} · ${formatDate(post.date)}`} title={post.title} crumbs={[['Journal', '/blog'], [post.category]]} />
      <article className="bg-white section-y">
        <div className="container-site grid gap-10 lg:grid-cols-[220px_1fr_220px]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="t-caption text-text-muted">Written by</p>
            <p className="mt-2 t-title-product">{post.author}</p>
            <p className="mt-1 text-[15px] text-text-muted">{post.readTime}</p>
            <div className="mt-6 hidden h-40 w-px bg-brand-100 lg:block">
              <motion.div className="w-px origin-top bg-brand-900" style={{ height: '100%', scaleY: progress }} />
            </div>
          </aside>
          <div className="prose-astra mx-auto w-full max-w-[720px]">
            {post.body.map(([type, content], i) => (
              <Reveal key={i} amount={0.3}>
                {type === 'p' && <p>{content}</p>}
                {type === 'h2' && <h2>{content}</h2>}
                {type === 'quote' && <blockquote>“{content}”</blockquote>}
                {type === 'ul' && <ul>{content.map((li) => <li key={li}>{li}</li>)}</ul>}
              </Reveal>
            ))}
            <div className="mt-12 flex flex-wrap gap-3 border-t border-brand-100 pt-8">
              <Link to="/blog" className="btn-outline gap-2"><ArrowLeftOutline24 className="size-5" /> All articles</Link>
              <Link to="/shop" className="btn-soft">Shop the edit</Link>
            </div>
          </div>
        </div>
      </article>
      <Link to={`/blog/${next.slug}`} className="group block bg-brand-900 py-16 text-white md:py-24">
        <div className="container-site flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="t-caption text-white/70">Next article</p>
            <p className="mt-3 max-w-[800px] t-headline-lg">{next.title}</p>
          </div>
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-brand-900 transition-transform duration-500 group-hover:translate-x-2">
            <ArrowRightOutline24 />
          </span>
        </div>
      </Link>
    </>
  )
}

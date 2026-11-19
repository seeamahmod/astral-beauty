import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDocumentTitle } from '../lib/utils.js'
import { SplitHero } from '../components/PageHero.jsx'
import { CountUp, EASE, Parallax, ParallaxImage, Reveal, SplitWords } from '../components/motion.jsx'
import { LeafOutline24, RabbitOutline24, RecycleOutline24, SparkleOutline24 } from '../components/icons'
import heroImg from '../assets/inner/about-hero.webp'
import storyImg from '../assets/inner/about-story.webp'
import valuesImg from '../assets/inner/about-values.webp'
import team1 from '../assets/inner/team-1.webp'
import team2 from '../assets/inner/team-2.webp'
import team3 from '../assets/inner/team-3.webp'

const VALUES = [
  [RabbitOutline24, 'Cruelty-free, always', 'No animal testing at any stage — for our formulas, our ingredients or our suppliers.'],
  [LeafOutline24, 'Clean by design', 'Purposeful ingredients only. No parabens, sulphates, phthalates or synthetic fragrance.'],
  [RecycleOutline24, 'Refill, reuse, return', 'Refillable cases, recycled glass and free return labels for empty packaging.'],
  [SparkleOutline24, 'Made to perform', 'Every formula is tested by dermatologists and makeup artists before it reaches you.'],
]

const TEAM = [
  [team1, 'Lena Moreau', 'Founder & creative director'],
  [team2, 'Amara Okafor', 'Head of sustainability'],
  [team3, 'Dr. Nadia Rahman', 'Lead dermatologist'],
]

const MILESTONES = [
  ['2019', 'Astrál is founded in a small studio with a single lipstick shade.'],
  ['2021', 'Our skincare line launches, built around barrier-first science.'],
  ['2023', 'Refillable packaging rolls out across the entire lipstick range.'],
  ['2026', 'Now shipping to 40+ countries with 2.5 million fans worldwide.'],
]

export default function About() {
  useDocumentTitle('Our Company')
  return (
    <>
      <SplitHero
        image={heroImg}
        alt="Woman with dewy, glowing skin against a warm beige backdrop"
        eyebrow="Our company"
        title="Beauty That Begins With You"
        text="Astrál was born from a simple belief: makeup and skincare should celebrate the face you already have — not hide it."
        crumbs={[['Company']]}
      />

      <section className="bg-white section-y">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:gap-20">
          <ParallaxImage src={storyImg} alt="Painterly portrait of a woman in a soft headscarf" className="h-[460px] sm:h-[600px] lg:h-[720px]" strength={12} />
          <div className="flex flex-col justify-center gap-8">
            <Reveal as="p" className="t-eyebrow">Our story</Reveal>
            <SplitWords text="From One Lipstick To A Global Ritual" className="t-headline-lg" />
            <Reveal as="p" className="t-body-lg text-ink-muted">
              Astrál started in 2019 at a kitchen table with one coral-red lipstick and a stubborn idea — that luxury beauty could be honest, kind and genuinely effective.
            </Reveal>
            <Reveal as="p" delay={0.1} className="t-body-lg text-ink-muted">
              Today our team of chemists, dermatologists and artists creates every formula in small batches, testing each one on real skin across every tone and type.
            </Reveal>
            <ol className="mt-4 grid gap-6 sm:grid-cols-2">
              {MILESTONES.map(([year, text], i) => (
                <Reveal as="li" key={year} delay={i * 0.08} className="border-t border-brand-200 pt-4">
                  <p className="t-title-card">{year}</p>
                  <p className="mt-2 t-body-md text-text-muted">{text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-brand-900 py-16 text-white md:py-24">
        <div className="container-site grid grid-cols-2 gap-10 text-center lg:grid-cols-4">
          {[[40, '+', 'Countries shipped'], [2.5, 'm', 'Social media fans'], [95, '%', 'Satisfaction score'], [96, '%', 'Vegan formulas']].map(([n, s, label]) => (
            <Reveal key={label}>
              <p className="text-[48px] leading-none font-medium tracking-[-1.5px] md:text-display-md">
                <CountUp to={n} decimals={n % 1 ? 1 : 0} suffix={s} />
              </p>
              <p className="mt-3 text-[15px] text-white/70 uppercase">{label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="values" className="scroll-mt-24 bg-surface-50 section-y">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-4">
              <Reveal as="p" className="t-eyebrow">Guiding principles</Reveal>
              <SplitWords text="What We Stand For" className="t-headline-lg" />
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {VALUES.map(([Icon, title, text], i) => (
                <Reveal as="li" key={title} delay={i * 0.08} className="group flex flex-col gap-4 bg-white p-6">
                  <motion.span whileInView={{ rotate: [0, -12, 0] }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 + i * 0.1 }} className="w-fit">
                    <Icon className="size-10 transition-transform duration-500 group-hover:scale-110" strokeWidth={1.3} />
                  </motion.span>
                  <p className="t-title-product">{title}</p>
                  <p className="t-body-md text-text-muted">{text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
          <ParallaxImage src={valuesImg} alt="Soft pink roses in a ceramic vase" className="h-[420px] sm:h-[560px] lg:h-full lg:min-h-[640px]" strength={10} />
        </div>
      </section>

      <section className="bg-white section-y">
        <div className="container-site">
          <div className="flex flex-col gap-4">
            <Reveal as="p" className="t-eyebrow">The people behind Astrál</Reveal>
            <SplitWords text="Meet Our Team" className="t-headline-lg" />
          </div>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {TEAM.map(([img, name, role], i) => (
              <Parallax key={name} speed={i === 1 ? 0.12 : 0.04}>
                <motion.figure
                  className="group"
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 1, ease: EASE, delay: i * 0.12 }}
                >
                  <div className="aspect-[4/5] overflow-hidden bg-surface-50">
                    <img src={img} alt={name} loading="lazy" className="h-full w-full object-cover grayscale-[30%] transition-all duration-1000 group-hover:scale-105 group-hover:grayscale-0" />
                  </div>
                  <figcaption className="mt-5">
                    <p className="t-title-card">{name}</p>
                    <p className="mt-2 t-body-md text-text-muted">{role}</p>
                  </figcaption>
                </motion.figure>
              </Parallax>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-100 py-20 text-center md:py-28">
        <div className="container-site flex flex-col items-center gap-8">
          <SplitWords text="Ready To Find Your Ritual?" className="t-display-md" />
          <Reveal className="flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-dark">Shop the collection</Link>
            <Link to="/contact" className="btn-outline">Get in touch</Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}

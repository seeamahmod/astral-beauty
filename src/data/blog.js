import cover1 from '../assets/inner/blog-cover-1.webp'
import cover2 from '../assets/inner/blog-cover-2.webp'
import cover3 from '../assets/inner/blog-cover-3.webp'
import cover4 from '../assets/inner/blog-cover-4.webp'
import cover5 from '../assets/inner/blog-cover-5.webp'
import cover6 from '../assets/inner/blog-cover-6.webp'

export const POSTS = [
  {
    slug: 'ethical-beauty',
    category: 'Ethical Beauty',
    date: '2026-03-01',
    readTime: '5 min read',
    title: 'Inside Our Commitment To Ethical, Cruelty-Free Beauty',
    excerpt: "Discover Astrál Beauty's dedication to ethical practices and cruelty-free beauty products.",
    cover: cover1,
    author: 'Lena Moreau',
    body: [
      ['p', 'From the very first sketch of our brand, one rule was non-negotiable: nothing we make is ever tested on animals. Not our finished formulas, not our raw ingredients, and not by any supplier working on our behalf.'],
      ['h2', 'What cruelty-free really means'],
      ['p', 'Cruelty-free is easy to print on a box and much harder to guarantee. We audit every ingredient supplier every year and keep signed declarations on file for each raw material that goes into an Astrál formula.'],
      ['ul', ['No animal testing at any stage of development', 'No sales into markets that require animal testing', '96% of our range is fully vegan — the rest contains ethically sourced beeswax']],
      ['h2', 'Fair partnerships'],
      ['p', 'Our shea butter comes from a women-led cooperative in northern Ghana, paid above fair-trade rates. Our mica is sourced only from audited mines with independently verified child-labour-free supply chains.'],
      ['quote', 'Beauty should never cost another living being its wellbeing.'],
      ['p', 'Ethics is a practice, not a badge. We publish an annual sourcing report so you can see exactly where we are — and where we still have work to do.'],
    ],
  },
  {
    slug: 'sustainable-beauty',
    category: 'Sustainable Beauty',
    date: '2026-02-18',
    readTime: '6 min read',
    title: "How We're Embracing Sustainability, From Packaging To Ingredients",
    excerpt: "Discover how we're embracing sustainability in beauty, from packaging to ingredients.",
    cover: cover4,
    author: 'Amara Okafor',
    body: [
      ['p', 'Sustainability is the quiet work behind every Astrál product. It starts long before a formula reaches your hands and continues long after the last swipe.'],
      ['h2', 'Packaging that comes back'],
      ['p', 'Our lipstick cases are refillable aluminium, our jars are made from 50% post-consumer glass, and our outer boxes are FSC-certified paper printed with soy inks.'],
      ['ul', ['Refills use 70% less material than a new product', 'Free return labels for empty packaging in 20 countries', 'Plastic-free shipping since 2025']],
      ['h2', 'Ingredients with a lighter footprint'],
      ['p', 'We favour upcycled and fermented ingredients, like rice filtrate left over from food production, which deliver results while reducing waste.'],
      ['quote', 'The most sustainable product is the one you love enough to finish.'],
    ],
  },
  {
    slug: 'serum-edit',
    category: 'Skincare Guide',
    date: '2026-01-27',
    readTime: '7 min read',
    title: 'The Serum Edit: Finding The Right Formula For Your Skin',
    excerpt: 'Vitamin C, hyaluronic acid or retinal? A simple guide to choosing — and layering — your serums.',
    cover: cover2,
    author: 'Dr. Nadia Rahman',
    body: [
      ['p', 'Serums are the most concentrated step in a routine, which is exactly why choosing the right one matters. Here is how our in-house dermatologist approaches it.'],
      ['h2', 'Start with your goal'],
      ['ul', ['Dullness and dark spots: vitamin C in the morning', 'Tightness and dehydration: hyaluronic acid, morning and night', 'Texture and fine lines: retinal, two to three nights a week to start']],
      ['h2', 'Layer thin to thick'],
      ['p', 'Apply watery essences first, then serums, then oils and creams. Wait about 30 seconds between layers so each one can absorb.'],
      ['quote', 'Consistency beats intensity. A gentle routine you use every day will outperform a harsh one you abandon.'],
    ],
  },
  {
    slug: 'barrier-first-routine',
    category: 'Skin Health',
    date: '2026-01-09',
    readTime: '5 min read',
    title: 'A Barrier-First Routine For Melanin-Rich Skin',
    excerpt: 'Why a healthy skin barrier is the foundation for an even tone — and how to protect it.',
    cover: cover3,
    author: 'Dr. Nadia Rahman',
    body: [
      ['p', 'Melanin-rich skin is resilient, but it is also more prone to post-inflammatory hyperpigmentation. Protecting the barrier is the best way to keep tone even.'],
      ['h2', 'Cleanse gently'],
      ['p', 'Swap foaming cleansers for a cream or milk formula that removes SPF and makeup without leaving skin tight.'],
      ['h2', 'Moisturise generously'],
      ['p', 'Look for ceramides, squalane and peptides — the building blocks of a healthy barrier. Our Radiant Silk Cream was formulated with exactly this in mind.'],
      ['ul', ['Daily broad-spectrum SPF 50', 'Introduce actives slowly, one at a time', 'Never pick or scrub dark spots']],
    ],
  },
  {
    slug: 'gentle-eye-care',
    category: 'Skincare Guide',
    date: '2025-12-16',
    readTime: '4 min read',
    title: 'Gentle Eye Care: What Your Delicate Skin Really Needs',
    excerpt: 'The skin around your eyes is up to 40% thinner. Here is how to care for it without irritation.',
    cover: cover5,
    author: 'Lena Moreau',
    body: [
      ['p', 'The under-eye area has fewer oil glands and thinner skin than the rest of the face, so it shows tiredness and dehydration first.'],
      ['h2', 'Use your ring finger'],
      ['p', 'It applies the least pressure. Tap product along the orbital bone rather than rubbing it in.'],
      ['h2', 'Hydrate before you conceal'],
      ['p', 'A drop of Hydra Dew Serum under concealer keeps it from creasing and lets the coverage look like skin.'],
    ],
  },
  {
    slug: 'lit-from-within-glow',
    category: 'Makeup Tips',
    date: '2025-11-28',
    readTime: '5 min read',
    title: 'Five Steps To A Lit-From-Within Glow',
    excerpt: 'Our lead makeup artist shares the five-minute routine behind our campaign glow.',
    cover: cover6,
    author: 'Chloe Bennett',
    body: [
      ['p', 'Glowing skin is less about highlighter and more about layering light-reflecting textures in the right order.'],
      ['ul', ['Prep with a dewy serum', 'Mix a drop of face oil into your foundation', 'Apply cream blush high on the cheeks', 'Set only the T-zone with loose powder', 'Finish with a satin lip']],
      ['quote', 'Skin first, makeup second. When the base is healthy, everything else looks effortless.'],
      ['p', 'Try it with Luminous Foundation, Rose Face Oil and Satin Luxe Lipstick for the full campaign look.'],
    ],
  },
]

export const getPost = (slug) => POSTS.find((p) => p.slug === slug)

export const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })

// Insights content loader.
//
// Every Markdown file in src/content/insights/ is compiled at build time by
// plugins/markdown.js and pulled in here with an eager glob, so the article
// list is identical in the SSR build, the prerender step, and the client
// bundle. Adding an article is dropping a .md file into that folder.
//
// Files are validated against the content contract. A file missing required
// fields (or one that failed to parse — the writer may still be mid-save) is
// skipped with a console.warn naming the file and the missing fields. The
// build never fails because of a bad article.

const modules = import.meta.glob('../content/insights/*.md', { eager: true })

export const REQUIRED_FIELDS = [
  'title',
  'seoTitle',
  'slug',
  'dek',
  'description',
  'category',
  'author',
  'order',
  'keyTakeaways',
  'cta',
]

export const AUTHORS = {
  'james-oosterhouse': {
    id: 'james-oosterhouse',
    name: 'James Oosterhouse',
    role: 'Founder & CEO, Syzygy',
    jobTitle: 'Founder & CEO',
    image: '/james.jpg',
    linkedin: 'https://www.linkedin.com/in/james-oosterhouse/',
  },
}

// Cover photos, one per article, served from public/images/insights/<slug>.jpg.
// All from Unsplash (Unsplash License: free for commercial use, no attribution
// required). Downloaded at 1200x750 via images.unsplash.com with
// ?w=1200&h=750&fit=crop&fm=jpg. Source photo and photographer for each:
//   ai-for-document-heavy-work        photo-1450101499163-c8848c66ca85 (photographer not recorded)
//   ai-governance-for-owner-led-...   photo-1434030216411-0b793f4b4173 (Green Chameleon)
//   ai-readiness-assessment           photo-1484480974693-6ca0a78fb36b (Glenn Carstens-Peters)
//   automating-quoting-in-manufact... photo-1581092160562-40aa08e78837 (ThisisEngineering)
//   build-buy-or-configure            photo-1519389950473-47ba0277781c (Marvin Meyer)
//   fractional-technology-partner     photo-1581091226825-a6a2a5aee158 (ThisisEngineering)
//   getting-employees-to-use-ai       photo-1552664730-d307ca884978 (photographer not recorded)
//   harnessing-ai-aptitude-midwest... photo-1477959858617-67f85cf4f1df (Pedro Lastra)
//   how-much-does-consulting-cost     photo-1554224155-6726b3ff858f (photographer not recorded)
//   measuring-ai-roi                  photo-1460925895917-afdab827c52f (Carlos Muza)
//   prototype-before-you-commit       photo-1581291518857-4e27b48ff24e (photographer not recorded)
//   what-an-ai-consultant-does        photo-1454165804606-c3d57bc86b40 (Scott Graham)
//   where-ai-pays-off-first           photo-1586528116311-ad8dd3c8310d (photographer not recorded)
// Full URL: https://images.unsplash.com/<photo-id>
// A frontmatter `cover` / `coverAlt` overrides the entry here.
export const COVER_WIDTH = 1200
export const COVER_HEIGHT = 750
const COVER_ALTS = {
  'ai-for-document-heavy-work': 'A hand with a pen marking up printed paperwork on a desk',
  'ai-governance-for-owner-led-companies': 'Someone writing a single page of notes at a desk beside a coffee cup',
  'ai-readiness-assessment': 'A hand ticking boxes on a handwritten checklist in a notebook',
  'automating-quoting-in-manufacturing': 'An engineer working through technical drawings on a workbench with tools',
  'build-buy-or-configure': 'A team of laptops and devices around a shared table, seen from above',
  'fractional-technology-partner': 'An engineer at a laptop beside automated manufacturing equipment',
  'getting-employees-to-use-ai': 'A team in a workshop session, one person leading at a wall of sticky notes',
  'harnessing-ai-aptitude-midwest-small-business': 'The Chicago skyline and Lake Michigan at dusk',
  'how-much-does-consulting-cost': 'Hands reviewing invoices and forms beside a calculator',
  'measuring-ai-roi': 'A laptop showing a dashboard of charts and figures',
  'prototype-before-you-commit': 'A hand sketching an early wireframe on paper',
  'what-an-ai-consultant-does': 'Two people reviewing notes together beside open laptops',
  'where-ai-pays-off-first': 'A busy distribution warehouse with stocked shelves and boxes',
}

const WORDS_PER_MINUTE = 225
const MIN_READING_MINUTES = 3

export const readingTime = (wordCount) =>
  Math.max(MIN_READING_MINUTES, Math.round((wordCount || 0) / WORDS_PER_MINUTE))

const isFilled = (value) => {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.keys(value).length > 0
  return true
}

// Warn at build time (SSR/prerender) and in dev; stay quiet in a visitor's console.
const shouldWarn = () => {
  try {
    return Boolean(import.meta.env?.SSR || import.meta.env?.DEV)
  } catch {
    return true
  }
}

function validate(article) {
  const { frontmatter: fm, file, error } = article
  const problems = []
  if (error) problems.push(`could not parse (${error})`)
  const missing = REQUIRED_FIELDS.filter((field) => !isFilled(fm[field]))
  if (missing.length) problems.push(`missing: ${missing.join(', ')}`)
  if (isFilled(fm.cta) && (!isFilled(fm.cta.heading) || !isFilled(fm.cta.body))) {
    problems.push('cta needs heading and body')
  }
  if (isFilled(fm.author) && !AUTHORS[fm.author]) problems.push(`unknown author "${fm.author}"`)
  if (isFilled(fm.slug) && `${fm.slug}.md` !== file) {
    // Not fatal: the URL follows the frontmatter slug; flag the drift.
    if (shouldWarn()) console.warn(`[insights] ${file}: slug "${fm.slug}" does not match filename`)
  }
  return problems
}

function normalise(article) {
  const fm = article.frontmatter
  const author = AUTHORS[fm.author]
  return {
    slug: String(fm.slug).trim(),
    title: fm.title,
    seoTitle: fm.seoTitle,
    dek: fm.dek,
    description: fm.description,
    category: fm.category,
    keywords: Array.isArray(fm.keywords) ? fm.keywords.map(String) : [],
    author,
    order: Number(fm.order),
    featured: fm.featured === true,
    keyTakeaways: Array.isArray(fm.keyTakeaways) ? fm.keyTakeaways.map(String) : [],
    faq: Array.isArray(fm.faq)
      ? fm.faq.filter((item) => item && isFilled(item.q) && isFilled(item.a)).map((item) => ({ q: String(item.q), a: String(item.a) }))
      : [],
    cta: {
      service: fm.cta.service || 'audit',
      heading: fm.cta.heading,
      body: fm.cta.body,
    },
    related: Array.isArray(fm.related) ? fm.related.map(String) : [],
    html: article.html,
    wordCount: article.wordCount,
    readingMinutes: readingTime(article.wordCount),
    cover: fm.cover || (COVER_ALTS[fm.slug] ? `/images/insights/${fm.slug}.jpg` : null),
    coverAlt: fm.coverAlt || COVER_ALTS[fm.slug] || '',
    file: article.file,
  }
}

function load() {
  const accepted = []
  const skipped = []
  for (const [path, mod] of Object.entries(modules)) {
    const article = mod?.default ?? mod
    const file = article?.file || path.split('/').pop()
    const problems = validate({ ...article, file })
    if (problems.length) {
      skipped.push({ file, problems })
      if (shouldWarn()) console.warn(`[insights] skipping ${file}: ${problems.join('; ')}`)
      continue
    }
    accepted.push(normalise({ ...article, file }))
  }

  // Curated order via frontmatter `order`; ties fall back to title.
  accepted.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))

  // Duplicate slugs keep the first (lowest order) entry.
  const seen = new Set()
  const unique = accepted.filter((article) => {
    if (seen.has(article.slug)) {
      skipped.push({ file: article.file, problems: [`duplicate slug "${article.slug}"`] })
      if (shouldWarn()) console.warn(`[insights] skipping ${article.file}: duplicate slug "${article.slug}"`)
      return false
    }
    seen.add(article.slug)
    return true
  })

  return { articles: unique, skipped }
}

const { articles, skipped } = load()

export const getAllInsights = () => articles
export const getSkippedInsights = () => skipped
export const getInsight = (slug) => articles.find((article) => article.slug === slug) || null
export const getFeatured = () => articles.find((article) => article.featured) || articles[0] || null

// Curated `related` first, then same-category articles, never the article itself.
export function getRelated(slug, limit = 3) {
  const current = getInsight(slug)
  if (!current) return []
  const picked = []
  const push = (article) => {
    if (article && article.slug !== slug && !picked.includes(article)) picked.push(article)
  }
  current.related.forEach((relatedSlug) => push(getInsight(relatedSlug)))
  if (picked.length < limit) {
    articles.filter((article) => article.category === current.category).forEach(push)
  }
  if (picked.length < limit) articles.forEach(push)
  return picked.slice(0, limit)
}

export const getCategories = () => [...new Set(articles.map((article) => article.category))]

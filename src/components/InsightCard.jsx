import { Link } from 'react-router-dom'
import SpotlightCard from './SpotlightCard'
import { insightPath } from '../data/routeMeta'
import { COVER_WIDTH, COVER_HEIGHT } from '../data/insights'

// One article card, led by its cover photo (see COVER_ALTS in data/insights.js).
// `featured` renders the large variant at the top of /insights/, photo beside
// the words. No dates anywhere, by design: articles are evergreen.

// Cover photo with a faint brand tint; zooms a touch on card hover.
function Cover({ article, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      {article.cover && (
        <img
          src={article.cover}
          alt={article.coverAlt}
          width={COVER_WIDTH}
          height={COVER_HEIGHT}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-syz-violet/20 via-transparent to-syz-sky/10" aria-hidden="true" />
    </div>
  )
}
export default function InsightCard({ article, featured = false, style, headingLevel = 'h3', className = 'animate-reveal' }) {
  const Heading = headingLevel
  const href = `${insightPath(article.slug)}/`
  const meta = (
    <span className="text-sm text-slate-500">
      {article.category} · {article.readingMinutes} min read
    </span>
  )
  const arrow = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )

  if (featured) {
    return (
      <SpotlightCard
        spotlightColor="rgba(167, 139, 250, 0.16)"
        className={`group rounded-3xl bg-white/75 backdrop-blur-sm border border-slate-200 hover:border-slate-300 transition-all duration-500 hover:shadow-2xl hover:shadow-syz-violet/10 overflow-hidden ${className}`}
        style={style}
      >
        <Link to={href} className="group relative z-10 grid md:grid-cols-[1.1fr_1fr]">
          <div className="order-2 flex flex-col justify-center p-8 md:order-1 md:p-12">
            <div className="flex flex-wrap items-center gap-3">
              <span className="brand-fill rounded-full px-3 py-1 text-xs font-semibold text-white">Featured</span>
              {meta}
            </div>
            <Heading className="mt-5 text-3xl md:text-4xl font-extrabold leading-tight tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-syz-purple-600">
              {article.title}
            </Heading>
            <p className="mt-4 text-lg text-slate-600 leading-relaxed">{article.dek}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-syz-purple-600">
              Read the article {arrow}
            </span>
          </div>
          <Cover article={article} className="order-1 aspect-[16/10] md:order-2 md:aspect-auto md:h-full md:min-h-[22rem]" />
        </Link>
      </SpotlightCard>
    )
  }

  return (
    <SpotlightCard
      spotlightColor="rgba(56, 189, 248, 0.14)"
      className={`group rounded-3xl bg-white/75 backdrop-blur-sm border border-slate-200 hover:border-slate-300 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-syz-violet/10 overflow-hidden flex ${className}`}
      style={style}
    >
      <Link to={href} className="group relative z-10 flex flex-1 flex-col">
        <Cover article={article} className="aspect-[16/10]" />
        <div className="flex flex-1 flex-col p-6 md:p-7">
          {meta}
          <Heading className="mt-2 text-xl font-bold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-syz-purple-600">
            {article.title}
          </Heading>
          <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-syz-purple-600">
            Read {arrow}
          </span>
        </div>
      </Link>
    </SpotlightCard>
  )
}

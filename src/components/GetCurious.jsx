import { Link } from 'react-router-dom'
import { getAllInsights } from '../data/insights'
import { insightPath } from '../data/routeMeta'
import useInView from '../hooks/useInView'
import OrbArt from './brand/OrbArt'

// "Get curious": the three most-read Insights. Each card leads with its own
// arrangement of the logo's bodies (OrbArt), which line up when the card is
// hovered; the words are just the title.

export default function GetCurious() {
  const ref = useInView()
  const articles = getAllInsights().slice(0, 3)
  if (!articles.length) return null

  return (
    <section id="insights" ref={ref} className="relative overflow-x-clip py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="rise text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
              Get <span className="brand-text">curious</span>.
            </h2>
          </div>
          <Link
            to="/insights/"
            className="rise inline-flex shrink-0 items-center gap-2 font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
            style={{ '--i': 1 }}
          >
            All insights <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {articles.map((a, i) => (
            <li key={a.slug} className="rise flex" style={{ '--i': i + 2 }}>
              <Link
                to={`${insightPath(a.slug)}/`}
                className="group flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white/70 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-syz-violet/10"
              >
                <OrbArt seed={a.slug} variant={i} className="h-44" />
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-sm text-syz-muted-2">{a.category}</span>
                  <h3 className="mt-1 text-lg font-bold leading-snug text-syz-ink transition-colors group-hover:text-syz-purple-600">
                    {a.title}
                  </h3>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

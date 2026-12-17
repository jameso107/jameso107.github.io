import { Link } from 'react-router-dom'
import { getAllInsights } from '../data/insights'
import { insightPath } from '../data/routeMeta'
import useInView from '../hooks/useInView'

// "Get curious": the three most-read Insights, nothing else. Each card's
// accent bar is a different stop on the brand colour cycle and stretches on
// hover.
const ACCENTS = ['from-syz-violet-500 to-syz-purple-600', 'from-syz-blue to-syz-sky', 'from-syz-sky to-syz-cyan']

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
            <p className="rise mt-4 max-w-xl text-lg text-syz-muted" style={{ '--i': 1 }}>
              Plain-English reads on putting AI to work.
            </p>
          </div>
          <Link
            to="/insights/"
            className="rise inline-flex shrink-0 items-center gap-2 font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
            style={{ '--i': 2 }}
          >
            All insights <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {articles.map((a, i) => (
            <li key={a.slug} className="rise flex" style={{ '--i': i + 3 }}>
              <Link
                to={`${insightPath(a.slug)}/`}
                className="group flex flex-1 flex-col rounded-3xl border border-slate-200 bg-white/70 p-7 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-syz-violet/10"
              >
                <span className={`block h-1 w-10 rounded-full bg-gradient-to-r transition-all duration-500 group-hover:w-20 ${ACCENTS[i]}`} />
                <span className="mt-6 text-sm text-syz-muted-2">
                  {a.category} · {a.readingMinutes} min read
                </span>
                <h3 className="mt-2 text-xl font-bold leading-snug text-syz-ink transition-colors group-hover:text-syz-purple-600">
                  {a.title}
                </h3>
                <span className="mt-auto pt-6 text-sm font-semibold text-syz-purple-600">
                  Read <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { results, RESULTS_FOOTNOTE } from './resultsData'
import useInView from '../../hooks/useInView'

// "See our work": one result at a time. A big number, what it means, and the
// short story behind it, each result in its own colour from the brand cycle.
// It advances on its own every few seconds (the active tab's bar fills to
// show when), pauses while the pointer or focus is on it, and any tab jumps
// straight to its result. All three stories are in the HTML.
const DURATION_MS = 6500
const TONES = [
  { text: 'from-syz-violet-500 to-syz-purple-600', glow: 'rgba(139,92,246,0.22)', bar: 'from-syz-violet-500 to-syz-purple-600' },
  { text: 'from-syz-blue to-syz-sky-600', glow: 'rgba(59,130,246,0.2)', bar: 'from-syz-blue to-syz-sky' },
  { text: 'from-syz-sky-600 to-syz-cyan', glow: 'rgba(34,211,238,0.22)', bar: 'from-syz-sky to-syz-cyan' },
]

export default function ResultsShowcase() {
  const ref = useInView()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [calm, setCalm] = useState(false)

  useEffect(() => {
    try {
      setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    if (paused || calm) return undefined
    const id = setTimeout(() => setActive((i) => (i + 1) % results.length), DURATION_MS)
    return () => clearTimeout(id)
  }, [active, paused, calm])

  return (
    <section id="results" ref={ref} className="relative overflow-x-clip py-28 md:py-36">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center">
          <h2 className="rise text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
            See our <span className="brand-text">work</span>.
          </h2>
          <p className="rise mt-4 text-lg text-syz-muted" style={{ '--i': 1 }}>
            Real results from real engagements.
          </p>
        </div>

        <div
          className={`rise relative mt-14 ${paused ? 'slide-paused' : ''}`}
          style={{ '--i': 2 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {/* A soft glow in the active result's colour */}
          {TONES.map((t, i) => (
            <div
              key={i}
              className={`absolute left-1/2 top-[40%] -z-10 h-[28rem] w-[44rem] max-w-[120%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${
                i === active % TONES.length ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ background: `radial-gradient(closest-side, ${t.glow}, transparent)` }}
              aria-hidden="true"
            />
          ))}

          <div className="grid" aria-live="polite">
            {results.map((r, i) => {
              const on = i === active
              const t = TONES[i % TONES.length]
              return (
                <article
                  key={r.id}
                  aria-hidden={!on}
                  className={`col-start-1 row-start-1 text-center transition-all ease-out ${
                    on ? 'opacity-100 translate-y-0 duration-700 delay-300' : 'pointer-events-none opacity-0 -translate-y-4 duration-300'
                  }`}
                >
                  <div className="text-sm font-semibold text-syz-muted-2">{r.industry}</div>
                  <div
                    className={`mt-3 bg-gradient-to-r bg-clip-text text-8xl font-extrabold leading-none tracking-tight text-transparent tabular-nums sm:text-9xl md:text-[10rem] ${t.text}`}
                  >
                    {r.value}
                    {r.suffix}
                  </div>
                  <div className="mt-4 text-2xl font-bold text-syz-ink md:text-3xl">{r.unit}</div>
                  <p className="mx-auto mt-5 max-w-xl leading-relaxed text-syz-muted">{r.detail}</p>
                </article>
              )
            })}
          </div>

          {/* Tabs: which result, and how long until the next */}
          <div className="mx-auto mt-12 grid max-w-xl grid-cols-3 gap-3" role="tablist" aria-label="Results">
            {results.map((r, i) => {
              const on = i === active
              const t = TONES[i % TONES.length]
              return (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className={`group flex flex-col self-start text-left text-sm font-semibold transition-colors ${on ? 'text-syz-ink' : 'text-slate-400 hover:text-syz-muted'}`}
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-slate-200">
                    {on && (
                      <span
                        key={`${r.id}-${active}`}
                        className={`block h-full rounded-full bg-gradient-to-r ${t.bar} ${calm ? '' : 'slide-progress'}`}
                        style={{ '--dur': `${DURATION_MS}ms` }}
                      />
                    )}
                  </span>
                  <span className="mt-3 block">{r.unit}</span>
                </button>
              )
            })}
          </div>
        </div>

        <p className="rise mt-12 text-center text-sm text-syz-muted-2" style={{ '--i': 3 }}>
          {RESULTS_FOOTNOTE}
        </p>
      </div>
    </section>
  )
}

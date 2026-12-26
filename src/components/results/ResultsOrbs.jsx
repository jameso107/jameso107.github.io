import { useState } from 'react'
import { results, RESULTS_FOOTNOTE } from './resultsData'
import { CountUp } from './useCountUp'
import useInView from '../../hooks/useInView'

// The syzygy: three orbs in the logo's colours (white, violet, sky) sit on
// one line, each holding a number. Hovering an orb (or focusing it, or
// tapping it on a touch screen) opens its story in the panel underneath; the
// story stays while the pointer moves down to it and closes when the pointer
// leaves the results area.
const ORB = {
  white: {
    // Literal hex (not from-white / text-syz-ink) so the dark theme's overrides
    // in src/styles/theme.css can't repaint the white body or its text.
    body: 'bg-gradient-to-br from-[#ffffff] to-[#f1f5f9] ring-1 ring-[#cbd5e1] shadow-[0_0_40px_rgba(100,116,139,0.25)]',
    text: 'text-[#0f172a]',
    sub: 'text-[#475569]',
    size: 'size-48 md:size-52',
  },
  violet: {
    body: 'bg-gradient-to-br from-syz-violet-500 to-syz-purple-600 shadow-[0_0_60px_rgba(139,92,246,0.55)]',
    text: 'text-white',
    sub: 'text-white/85',
    size: 'size-56 md:size-64',
  },
  sky: {
    body: 'bg-gradient-to-br from-syz-sky-400 to-syz-sky-600 shadow-[0_0_50px_rgba(14,165,233,0.5)]',
    text: 'text-white',
    sub: 'text-white/85',
    size: 'size-48 md:size-52',
  },
}

export default function ResultsOrbs() {
  const [open, setOpen] = useState(null)
  const active = results.find((r) => r.id === open)
  const ref = useInView()

  return (
    <section id="results" ref={ref} className="relative overflow-x-clip py-24">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-syz-violet/15 blur-3xl"></div>
      </div>
      <div className="mx-auto max-w-6xl px-6">
        <div className="rise mb-14 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
            See our <span className="brand-text">work</span>.
          </h2>
          <p className="mt-3 text-syz-muted">Hover over an orb to see the story.</p>
        </div>

        <div onMouseLeave={() => setOpen(null)}>
        <div className="relative flex flex-col items-center gap-10 md:flex-row md:justify-center md:gap-14">
          {/* The alignment line the three bodies sit on */}
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-syz-violet/60 to-transparent md:inset-x-0 md:inset-y-auto md:left-0 md:top-1/2 md:h-px md:w-auto md:translate-x-0 md:bg-gradient-to-r" aria-hidden="true" />

          {results.map((result, idx) => {
            const o = ORB[result.orb]
            const selected = open === result.id
            return (
              <button
                key={result.id}
                type="button"
                onMouseEnter={() => setOpen(result.id)}
                onFocus={() => setOpen(result.id)}
                onClick={() => setOpen(result.id)}
                aria-expanded={selected}
                aria-controls="results-orb-story"
                className={`relative flex shrink-0 flex-col items-center justify-center rounded-full text-center rise transition-all duration-500 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-syz-violet/50 ${o.size} ${o.body} ${
                  selected ? 'scale-105 ring-4 ring-syz-violet/40' : open ? 'opacity-60 hover:opacity-100' : ''
                }`}
                style={{ '--i': idx + 1 }}
              >
                <CountUp value={result.value} suffix={result.suffix} className={`text-5xl font-extrabold leading-none tracking-tight md:text-6xl ${o.text}`} />
                <span className={`mt-2 max-w-[9rem] text-sm font-semibold leading-snug ${o.sub}`}>{result.unit}</span>
              </button>
            )
          })}
        </div>

        <div id="results-orb-story" aria-live="polite" className="mx-auto mt-14 max-w-2xl">
          <div
            className={`grid transition-all duration-500 ${active ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
          >
            <div className="overflow-hidden">
              {active && (
                <div className="rounded-3xl border border-slate-200 bg-white/80 p-8 text-center shadow-sm backdrop-blur-sm">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-syz-muted-2">{active.industry}</span>
                  <div className={`mt-2 bg-gradient-to-r ${active.gradient} bg-clip-text text-2xl font-extrabold text-transparent`}>{active.label}</div>
                  <p className="mt-3 leading-relaxed text-syz-muted">{active.detail}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        </div>

        <p className="rise mt-8 text-center text-sm text-syz-muted-2" style={{ '--i': 4 }}>{RESULTS_FOOTNOTE}</p>
      </div>
    </section>
  )
}

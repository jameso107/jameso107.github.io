import { useEffect, useRef, useState } from 'react'
import { results, RESULTS_FOOTNOTE } from './resultsData'
import { CountUp } from './useCountUp'
import useInView from '../../hooks/useInView'

// The syzygy: three orbs in the logo's colours (white, violet, sky) sit on
// one line, each holding a number. Hovering an orb (or focusing it, or
// tapping it on a touch screen) opens its story in the panel underneath; the
// story stays while the pointer moves down to it and closes when the pointer
// leaves the results area.
//
// Phones: every story is laid out under its orb (nothing opens or closes, so
// the page never jumps), and each one fades from translucent to solid as it
// scrolls up toward the middle of the screen. The orb whose story is most in
// view gets the selected ring.
const MOBILE = '(max-width: 767px)'

function useScrollStories() {
  const refs = useRef([])
  const [current, setCurrent] = useState(null)

  useEffect(() => {
    const mq = window.matchMedia(MOBILE)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let last = null

    const paint = () => {
      raf = 0
      const vh = window.innerHeight
      let best = null
      let bestP = 0
      refs.current.forEach((el, i) => {
        if (!el) return
        if (!mq.matches) {
          el.style.opacity = ''
          el.style.transform = ''
          return
        }
        // 0 while the card is in the lower third of the screen, 1 once its
        // top reaches the middle.
        const top = el.getBoundingClientRect().top
        const p = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.35)))
        el.style.opacity = still.matches ? '1' : String(0.2 + 0.8 * p)
        el.style.transform = still.matches ? '' : `translateY(${(1 - p) * 14}px)`
        if (p > bestP + 0.001 || (p === 1 && bestP === 1)) {
          bestP = p
          best = i
        }
      })
      const next = mq.matches && bestP > 0.5 ? best : null
      if (next !== last) {
        last = next
        setCurrent(next)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }

    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    mq.addEventListener('change', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      mq.removeEventListener('change', onScroll)
    }
  }, [])

  return { refs, current }
}
const ORB = {
  white: {
    // Literal hex (not from-white / text-syz-ink) so the dark theme's overrides
    // in src/styles/theme.css can't repaint the white body or its text.
    body: 'bg-gradient-to-br from-[#ffffff] to-[#f1f5f9] ring-1 ring-[#cbd5e1] shadow-[0_0_40px_rgba(100,116,139,0.25)]',
    text: 'text-[#0f172a]',
    sub: 'text-[#475569]',
    size: 'size-24 md:size-52',
  },
  violet: {
    body: 'bg-gradient-to-br from-syz-violet-500 to-syz-purple-600 shadow-[0_0_60px_rgba(139,92,246,0.55)]',
    text: 'text-white',
    sub: 'text-white/85',
    size: 'size-28 md:size-64',
  },
  sky: {
    body: 'bg-gradient-to-br from-syz-sky-400 to-syz-sky-600 shadow-[0_0_50px_rgba(14,165,233,0.5)]',
    text: 'text-white',
    sub: 'text-white/85',
    size: 'size-24 md:size-52',
  },
}

export default function ResultsOrbs() {
  const [open, setOpen] = useState(null)
  const active = results.find((r) => r.id === open)
  const ref = useInView()
  const { refs: storyRefs, current: inView } = useScrollStories()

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
          <p className="mt-3 text-syz-muted"><span className="hidden md:inline">Hover over an orb to see the story.</span><span className="md:hidden">Scroll to see the story behind each orb.</span></p>
        </div>

        <div onMouseLeave={() => setOpen(null)}>
        {/* Desktop: the three bodies sit side by side on a horizontal line.
            Phone: they hang on a vertical line down the left, each with its
            label beside it and its story opening right underneath, so a tap
            never sends the story off-screen below the other orbs. */}
        <div className="relative mx-auto flex max-w-md flex-col gap-8 md:max-w-none md:flex-row md:items-center md:justify-center md:gap-14">
          {/* The alignment line the three bodies sit on (through the orb column's centre on phones) */}
          <div className="absolute inset-y-0 left-14 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-syz-violet/60 to-transparent md:inset-x-0 md:inset-y-auto md:left-0 md:top-1/2 md:h-px md:w-auto md:translate-x-0 md:bg-gradient-to-r" aria-hidden="true" />

          {results.map((result, idx) => {
            const o = ORB[result.orb]
            const selected = open === result.id
            const reading = inView === idx
            return (
              <div key={result.id} className="relative grid grid-cols-[7rem_1fr] items-center gap-x-5 md:block">
                <div className="flex justify-center">
                  <button
                    type="button"
                    onMouseEnter={() => setOpen(result.id)}
                    onFocus={() => setOpen(result.id)}
                    onClick={() => setOpen(result.id)}
                    aria-expanded={selected}
                    aria-controls={`results-orb-story-${result.id}`}
                    aria-label={`${result.value}${result.suffix} ${result.unit}`}
                    className={`relative flex shrink-0 flex-col items-center justify-center rounded-full text-center rise transition-all duration-500 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-syz-violet/50 ${o.size} ${o.body} ${
                      selected ? 'md:scale-105 md:ring-4 md:ring-syz-violet/40' : open ? 'md:opacity-60 md:hover:opacity-100' : ''
                    } ${reading ? 'max-md:scale-105 max-md:ring-4 max-md:ring-syz-violet/40' : ''}`}
                    style={{ '--i': idx + 1 }}
                  >
                    <CountUp value={result.value} suffix={result.suffix} className={`text-3xl font-extrabold leading-none tracking-tight md:text-6xl ${o.text}`} />
                    <span className={`mt-2 hidden max-w-[9rem] text-sm font-semibold leading-snug md:block ${o.sub}`}>{result.unit}</span>
                  </button>
                </div>

                {/* Phone: the label beside the orb (tapping it opens the story too) */}
                <button
                  type="button"
                  onClick={() => setOpen(result.id)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="rise text-left md:hidden"
                  style={{ '--i': idx + 1 }}
                >
                  <span className="block text-lg font-bold leading-snug text-syz-ink">{result.unit}</span>
                  <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.08em] text-syz-muted-2">{result.industry}</span>
                </button>

                {/* Phone: the story sits under its orb and fades in as it scrolls up */}
                <div
                  id={`results-orb-story-${result.id}`}
                  ref={(el) => { storyRefs.current[idx] = el }}
                  className="col-span-2 mt-4 will-change-[opacity,transform] md:hidden"
                >
                  <div className="relative rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
                    <div className={`bg-gradient-to-r ${result.gradient} bg-clip-text text-lg font-extrabold leading-snug text-transparent`}>{result.label}</div>
                    <p className="mt-2 text-[15px] leading-relaxed text-syz-muted">{result.detail}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div aria-live="polite" className="mx-auto mt-14 hidden max-w-2xl md:block">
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

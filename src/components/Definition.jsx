import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POSITIONING } from '../data/routeMeta'
import { serviceUrl } from '../data/services'

// "What is Syzygy?" told with the logo. The section pins while it scrolls
// past and steps through five beats, each a few words: the three logo bodies
// wait off the line as outlines, then AI (violet), people (sky) and your
// business (white) each fill in and drop onto the line, and on the last beat
// they slide together into the SYZYGY mark itself, with the wordmark beneath.
//
// Every step's text is real HTML in the server render; the server shows the
// last step, so the definition is visible before the script runs.

// Diameters in px at full size; the logo's proportions (violet 1, white 0.8,
// sky 0.6). x/y: resting spot (% of the stage) before the body joins; line:
// its spot on the line; mark: its offset (in violet diameters) in the logo.
const V = 76
const BODIES = [
  { key: 'ai', label: 'AI', orb: 'violet', d: V, x: 50, y: 16, line: 50, mark: 0, z: 2 },
  { key: 'people', label: 'People', orb: 'sky', d: V * 0.6, x: 84, y: 76, line: 80, mark: 0.6, z: 3 },
  { key: 'business', label: 'Your business', orb: 'white', d: V * 0.8, x: 16, y: 72, line: 20, mark: -0.6, z: 1 },
]

const STEPS = [
  { kicker: 'syz·y·gy · [siz-uh-jee]', title: 'Three bodies. One line.' },
  { kicker: 'AI', title: 'The right tools.', service: { id: 'audit', name: 'AI Audit' } },
  { kicker: 'People', title: 'A confident team.', service: { id: 'training', name: 'AI Training' } },
  { kicker: 'Your business', title: 'Tools that pay off.', service: { id: 'custom-tools', name: 'Custom Tools & Builds' } },
  { kicker: 'Aligned', title: 'That’s Syzygy.', body: POSITIONING },
]
const LAST = STEPS.length - 1

export default function Definition() {
  const sectionRef = useRef(null)
  const [step, setStep] = useState(LAST)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotionPreference = () => setReducedMotion(motionQuery.matches)
    syncMotionPreference()
    motionQuery.addEventListener?.('change', syncMotionPreference)

    let raf = 0
    const update = () => {
      raf = 0
      const r = section.getBoundingClientRect()
      const travel = Math.max(1, r.height - window.innerHeight)
      const p = Math.min(0.999, Math.max(0, -r.top / travel))
      setStep(Math.floor(p * STEPS.length))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      motionQuery.removeEventListener?.('change', syncMotionPreference)
    }
  }, [])

  const goTo = (i) => {
    const section = sectionRef.current
    const travel = section.offsetHeight - window.innerHeight
    const top = section.getBoundingClientRect().top + window.scrollY
    const target = top + travel * ((i + 0.5) / STEPS.length)
    window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const previousStep = () => goTo(Math.max(0, step - 1))
  const nextStep = () => goTo(Math.min(LAST, step + 1))

  const formed = step === LAST

  return (
    <section id="definition" ref={sectionRef} className="relative" style={{ height: '300vh' }}>
      <div className="sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden px-6 pt-24 pb-10">
        {/* Light that brightens as the bodies come together */}
        <div
          className="absolute left-1/2 top-[45%] -z-10 h-[30rem] w-[48rem] max-w-[140%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000"
          style={{
            background: 'radial-gradient(closest-side, rgba(139,92,246,0.22), rgba(14,165,233,0.08) 60%, transparent)',
            opacity: 0.35 + (Math.min(step, 4) / 4) * 0.65,
          }}
          aria-hidden="true"
        />

        <div className="mx-auto w-full max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
            What is <span className="brand-text">Syzygy</span>?
          </h2>

          {/* The stage: one line, the logo's three bodies */}
          <div className="relative mx-auto mt-8 h-56 w-full max-w-2xl sm:h-64" aria-hidden="true">
            <div className="absolute inset-x-[8%] top-1/2 h-px -translate-y-1/2 bg-slate-300/70" />
            <div
              className="brand-fill absolute inset-x-[8%] top-1/2 h-[3px] origin-center -translate-y-1/2 rounded-full transition-[transform,opacity] duration-700"
              style={{ transform: `scaleX(${step >= 3 ? 1 : step / 3})`, opacity: step ? 1 : 0 }}
            />
            {BODIES.map((b, i) => {
              const on = step > i
              const current = step === i + 1
              const left = formed ? `calc(50% + ${b.mark * V}px)` : on ? `${b.line}%` : `${b.x}%`
              const top = on ? '50%' : `${b.y}%`
              return (
                <div
                  key={b.key}
                  className="absolute transition-[left,top] duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                  style={{ left, top, zIndex: b.z }}
                >
                  <div
                    className={`-translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-500 ${on ? `orb-${b.orb}` : 'orb-ghost'} ${current ? 'scale-125' : ''}`}
                    style={{ width: b.d, height: b.d }}
                  />
                  <div
                    className={`absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap text-sm font-semibold transition-all duration-500 ${
                      formed ? 'opacity-0' : on ? 'text-syz-ink' : 'text-slate-400'
                    }`}
                    style={{ marginTop: b.d / 2 + 14 }}
                  >
                    {b.label}
                  </div>
                </div>
              )
            })}
            {/* The wordmark appears under the finished mark */}
            <div
              className={`absolute inset-x-0 top-[calc(50%+3.5rem)] text-lg font-semibold tracking-[0.45em] text-syz-ink transition-all duration-700 ${
                formed ? 'opacity-100 translate-y-0 delay-500' : 'opacity-0 translate-y-2'
              }`}
            >
              SYZYGY
            </div>
          </div>

          {/* A few words per step, cross-fading in place */}
          <div className="mt-6 grid" aria-live="polite" aria-atomic="true">
            {STEPS.map((s, i) => {
              const active = i === step
              return (
                <div
                  key={s.title}
                  aria-hidden={!active}
                  className={`col-start-1 row-start-1 ${
                    active
                      ? 'opacity-100 translate-y-0'
                      : `pointer-events-none opacity-0 ${i < step ? '-translate-y-4' : 'translate-y-4'}`
                  }`}
                  style={{ transition: reducedMotion ? 'none' : 'opacity 500ms ease, transform 500ms ease' }}
                >
                  <div className="text-sm font-semibold text-syz-purple-600">{s.kicker}</div>
                  <h3 className="mt-1 text-3xl font-bold tracking-tight text-syz-ink md:text-4xl">{s.title}</h3>
                  {s.body && <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-syz-muted">{s.body}</p>}
                  {s.service && (
                    <Link
                      to={serviceUrl(s.service.id)}
                      tabIndex={active ? undefined : -1}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
                    >
                      {s.service.name}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              )
            })}
          </div>

          {/* Explicit controls make the story usable without precise scrolling. */}
          <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="What is Syzygy story steps">
            <button
              type="button"
              onClick={previousStep}
              disabled={step === 0}
              className="min-h-11 rounded-full border border-slate-300 bg-white/80 px-4 text-sm font-semibold text-syz-ink shadow-sm transition-colors hover:border-syz-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous step"
            >
              <span aria-hidden="true">←</span> Back
            </button>

            <div className="flex items-center justify-center" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
              {STEPS.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Step ${i + 1} of ${STEPS.length}: ${s.title}`}
                  aria-current={i === step ? 'step' : undefined}
                  className="flex h-11 w-8 items-center justify-center"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all duration-500 ${
                      i === step ? 'brand-fill w-7' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={nextStep}
              disabled={step === LAST}
              className="min-h-11 rounded-full border border-slate-300 bg-white/80 px-4 text-sm font-semibold text-syz-ink shadow-sm transition-colors hover:border-syz-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next step"
            >
              Next <span aria-hidden="true">→</span>
            </button>
          </nav>
        </div>
      </div>
    </section>
  )
}

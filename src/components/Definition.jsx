import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POSITIONING } from '../data/routeMeta'
import { serviceUrl } from '../data/services'

// "What is Syzygy?" told one idea per screen. The section pins while it
// scrolls past and steps through five short beats: the word, then AI, people
// and your business each moving onto the line (with the service that does
// that part), then the full alignment and what Syzygy is. The diagram above
// the words only ever changes one thing at a time.
//
// Every step's text is real HTML in the server render; the server shows the
// last step, so the definition is visible before the script runs.
const BODIES = [
  { key: 'ai', label: 'AI', x: 18, y: 22, color: 'from-syz-violet-500 to-syz-purple-600', glow: 'rgba(139,92,246,0.55)' },
  { key: 'people', label: 'People', x: 50, y: 80, color: 'from-syz-blue to-syz-sky', glow: 'rgba(59,130,246,0.5)' },
  { key: 'business', label: 'Your business', x: 82, y: 28, color: 'from-syz-sky to-syz-cyan', glow: 'rgba(14,165,233,0.5)' },
]

const STEPS = [
  {
    kicker: 'syz·y·gy  [siz-uh-jee]',
    title: 'Three bodies, one line.',
    body: 'A syzygy is the perfect alignment of three celestial bodies, like a solar eclipse.',
  },
  {
    kicker: '01 · AI',
    title: 'The right tools.',
    body: 'We find where AI fits how your business runs, and what to buy versus build.',
    service: { id: 'audit', name: 'AI Audit' },
  },
  {
    kicker: '02 · People',
    title: 'A confident team.',
    body: 'Hands-on training on your own documents and questions, so people use it on real work.',
    service: { id: 'training', name: 'AI Training' },
  },
  {
    kicker: '03 · Your business',
    title: 'Tools that pay off.',
    body: 'We build what earns its keep and plug it into the way work already moves.',
    service: { id: 'custom-tools', name: 'Custom Tools & Builds' },
  },
  {
    kicker: 'Aligned',
    title: 'AI works when everything lines up.',
    body: POSITIONING,
  },
]
const LAST = STEPS.length - 1
// How far the coloured line reaches at each step: up to the body that just
// joined, then the full width once all three are on it.
const FILL_TO = [0, BODIES[0].x - 6, BODIES[1].x - 6, 88]

export default function Definition() {
  const sectionRef = useRef(null)
  const [step, setStep] = useState(LAST)

  useEffect(() => {
    const section = sectionRef.current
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
    }
  }, [])

  const goTo = (i) => {
    const section = sectionRef.current
    const travel = section.offsetHeight - window.innerHeight
    const top = section.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + travel * ((i + 0.5) / STEPS.length) })
  }

  const aligned = step === LAST

  return (
    <section id="definition" ref={sectionRef} className="relative" style={{ height: `${STEPS.length * 90 + 10}vh` }}>
      <div className="sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden px-6 pt-24 pb-10">
        <div className="mx-auto w-full max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
            What is <span className="brand-text">Syzygy</span>?
          </h2>

          {/* The diagram: one line, three bodies. Before its step a body
              waits off the line as a faint outline; on its step it fills
              with colour and moves onto the line. */}
          <div className="relative mx-auto mt-10 h-44 w-full max-w-2xl sm:h-56" aria-hidden="true">
            <div className="absolute inset-x-[6%] top-1/2 h-px -translate-y-1/2 bg-slate-300/70" />
            <div
              className="brand-fill absolute left-[6%] top-1/2 h-[3px] -translate-y-1/2 rounded-full transition-[width,opacity] duration-700 ease-out"
              style={{ width: `${FILL_TO[Math.min(step, 3)]}%`, opacity: step ? 1 : 0 }}
            />
            {BODIES.map((b, i) => {
              const on = step > i
              const current = step === i + 1
              return (
                <div
                  key={b.key}
                  className="absolute -translate-x-1/2 -translate-y-1/2 transition-[top] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                  style={{ left: `${b.x}%`, top: on ? '50%' : `${b.y}%` }}
                >
                  <div
                    className={`relative size-12 rounded-full transition-all duration-700 sm:size-16 ${
                      on ? `bg-gradient-to-br ${b.color}` : 'border-2 border-dashed border-slate-300 bg-white/40'
                    } ${current ? 'scale-125' : ''}`}
                    style={{ boxShadow: on ? `0 0 ${aligned ? 48 : 28}px ${b.glow}` : 'none' }}
                  >
                    {current && <span className={`absolute inset-0 animate-ping rounded-full bg-gradient-to-br opacity-30 ${b.color}`} />}
                  </div>
                  <div
                    className={`absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap text-sm font-semibold transition-colors duration-500 ${
                      on ? 'text-syz-ink' : 'text-slate-400'
                    }`}
                  >
                    {b.label}
                  </div>
                </div>
              )
            })}
          </div>

          {/* One step's words at a time, cross-fading in place */}
          <div className="mt-14 grid min-h-[12rem] sm:min-h-[10rem]">
            {STEPS.map((s, i) => {
              const active = i === step
              return (
                <div
                  key={s.title}
                  className={`col-start-1 row-start-1 transition-all ${
                    active
                      ? 'opacity-100 translate-y-0 duration-500 delay-200'
                      : `pointer-events-none opacity-0 duration-200 ${i < step ? '-translate-y-4' : 'translate-y-4'}`
                  }`}
                >
                  <div className="text-sm font-semibold text-syz-purple-600">{s.kicker}</div>
                  <h3 className={`mt-2 font-bold tracking-tight text-syz-ink ${i === LAST ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl'}`}>
                    {s.title}
                  </h3>
                  <p className={`mx-auto mt-4 leading-relaxed text-syz-muted ${i === LAST ? 'max-w-3xl text-base md:text-lg' : 'max-w-xl text-lg'}`}>
                    {s.body}
                  </p>
                  {s.service && (
                    <Link
                      to={serviceUrl(s.service.id)}
                      tabIndex={active ? undefined : -1}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
                    >
                      {s.service.name}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              )
            })}
          </div>

          {/* Where you are in the story; each dot jumps to its step */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Step ${i + 1} of ${STEPS.length}: ${s.title}`}
                className="group p-1.5"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === step ? 'brand-fill w-8' : 'w-1.5 bg-slate-300 group-hover:bg-slate-400'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

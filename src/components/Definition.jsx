import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POSITIONING } from '../data/routeMeta'
import { serviceUrl } from '../data/services'

// "What is Syzygy?" — the reader makes the syzygy happen. The section pins
// while it scrolls past; the three bodies start scattered on their orbits and
// lock into a line one by one (AI, then people, then your business). As each
// locks, its word lights up in the definition and a link to the service that
// serves it appears beneath it; when all three are aligned the axis joins
// them and "syz·y·gy" glows. Hovering a body highlights its word, and the
// other way round.
//
// The server render (and reduced motion) shows the finished, aligned state,
// so the definition and links are always there to read.
const BODIES = [
  {
    key: 'ai',
    label: 'AI',
    x: 18,
    lockAt: 0.06,
    orbit: { rx: 44, ry: 38, phase: 2.6, speed: 0.22 },
    service: { id: 'audit', name: 'AI Audit' },
    size: 'size-14 sm:size-[4.5rem]',
    cls: 'bg-gradient-to-br from-syz-violet-500 to-syz-purple-600',
    glow: 'rgba(139,92,246,0.6)',
    word: 'data-[on=true]:text-syz-violet-500',
  },
  {
    key: 'people',
    label: 'People',
    x: 50,
    lockAt: 0.28,
    orbit: { rx: 30, ry: 30, phase: 5.2, speed: -0.3 },
    service: { id: 'training', name: 'AI Training' },
    size: 'size-11 sm:size-14',
    cls: 'bg-gradient-to-br from-syz-sky-400 to-syz-sky-600',
    glow: 'rgba(14,165,233,0.55)',
    word: 'data-[on=true]:text-syz-sky',
  },
  {
    key: 'business',
    label: 'Your business',
    x: 82,
    lockAt: 0.5,
    orbit: { rx: 16, ry: 24, phase: 0.9, speed: 0.4 },
    service: { id: 'custom-tools', name: 'Custom Tools & Builds' },
    size: 'size-12 sm:size-16',
    cls: 'bg-gradient-to-br from-white to-slate-100 ring-1 ring-slate-300',
    glow: 'rgba(100,116,139,0.4)',
    word: 'data-[on=true]:text-syz-ink',
  },
]
// Each body takes about a third of the scroll to slide home, and the three
// overlap, so something is always gently moving: no bursts, no dead stretches.
const LOCK_SPAN = 0.32
const COMPLETE_AT = 0.82
// How quickly the scene catches up with the scroll position (per second).
// Wheel steps and trackpad flicks glide instead of jumping.
const FOLLOW = 6

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (p) => -(Math.cos(Math.PI * p) - 1) / 2

export default function Definition() {
  const sectionRef = useRef(null)
  const bodyRefs = useRef([])
  const captionRefs = useRef([])
  const wordRefs = useRef([])
  const axisRef = useRef(null)
  const termRef = useRef(null)
  const hintRef = useRef(null)
  const [hover, setHover] = useState(null)
  const [pinned, setPinned] = useState(true)

  useEffect(() => {
    const section = sectionRef.current
    let calm = false
    try {
      calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      /* ignore */
    }
    if (calm) {
      setPinned(false)
      return undefined
    }

    let raf = 0
    let visible = false
    let last = 0
    let p = -1
    const t0 = performance.now()

    const frame = (now) => {
      const r = section.getBoundingClientRect()
      const travel = Math.max(1, r.height - window.innerHeight)
      const target = clamp(-r.top / travel)
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      // Glide toward the scroll position rather than snapping to it.
      p = p < 0 ? target : p + (target - p) * (1 - Math.exp(-FOLLOW * dt))
      const t = (now - t0) / 1000

      BODIES.forEach((b, i) => {
        const q = ease(clamp((p - b.lockAt) / LOCK_SPAN))
        const a = b.orbit.phase + t * b.orbit.speed
        const sx = 50 + b.orbit.rx * Math.cos(a)
        const sy = 50 + b.orbit.ry * Math.sin(a)
        const el = bodyRefs.current[i]
        el.style.left = `${sx + (b.x - sx) * q}%`
        el.style.top = `${sy + (50 - sy) * q}%`
        const locked = q > 0.97
        const show = clamp((q - 0.75) / 0.25)
        captionRefs.current[i].style.opacity = String(show)
        captionRefs.current[i].style.translate = `-50% ${(1 - show) * 8}px`
        captionRefs.current[i].style.pointerEvents = locked ? 'auto' : 'none'
        wordRefs.current[i].dataset.on = String(locked)
        el.dataset.on = String(locked)
      })

      const done = clamp((p - COMPLETE_AT) / 0.1)
      axisRef.current.style.opacity = String(done)
      axisRef.current.style.transform = `scaleX(${0.2 + 0.8 * done})`
      termRef.current.dataset.on = String(done > 0.9)
      hintRef.current.style.opacity = String(1 - clamp(p / 0.12))

      raf = visible ? requestAnimationFrame(frame) : 0
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(section)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const hoverProps = (key) => ({
    onMouseEnter: () => setHover(key),
    onMouseLeave: () => setHover(null),
  })

  return (
    <section
      id="definition"
      ref={sectionRef}
      className={`relative overflow-x-clip ${pinned ? 'h-[300vh]' : ''}`}
    >
      {/* Background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full blur-3xl bg-syz-violet/15"></div>
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full blur-3xl bg-syz-sky/10"></div>
      </div>

      <div className={`${pinned ? 'sticky top-0 min-h-screen' : 'py-32'} flex flex-col justify-center px-6 pt-28 pb-10`}>
        <div className="mx-auto w-full max-w-5xl text-center">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-5">
            What is <span className="bg-gradient-to-r from-syz-violet-500 via-syz-sky to-syz-violet-500 bg-clip-text text-transparent animate-gradient-pan">Syzygy</span>?
          </h2>
          <p className="text-base md:text-xl text-slate-900 font-medium max-w-3xl mx-auto leading-relaxed">
            {POSITIONING}
          </p>

          {/* The alignment */}
          <div className="relative mx-auto mt-8 h-[200px] w-full max-w-3xl sm:h-[240px]">
            <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {BODIES.map((b, i) => (
                <ellipse
                  key={b.key}
                  cx="50"
                  cy="50"
                  rx={b.orbit.rx}
                  ry={b.orbit.ry}
                  fill="none"
                  stroke={i === 1 ? 'rgba(14,165,233,0.3)' : 'rgba(139,92,246,0.25)'}
                  strokeDasharray={i === 0 ? '' : '3 5'}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <div
              ref={axisRef}
              className="absolute left-[8%] right-[8%] top-1/2 h-px origin-center bg-gradient-to-r from-transparent via-syz-violet-500 to-transparent"
              aria-hidden="true"
            />

            {BODIES.map((b, i) => (
              <div
                key={b.key}
                ref={(el) => {
                  bodyRefs.current[i] = el
                }}
                {...hoverProps(b.key)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-[transform,box-shadow] duration-300 ${b.size} ${b.cls} ${
                  hover === b.key ? 'scale-125' : ''
                }`}
                style={{ left: `${b.x}%`, top: '50%', boxShadow: `0 0 ${hover === b.key ? 44 : 26}px ${b.glow}` }}
                aria-hidden="true"
              />
            ))}

            {BODIES.map((b, i) => (
              <div
                key={b.key}
                ref={(el) => {
                  captionRefs.current[i] = el
                }}
                {...hoverProps(b.key)}
                className="absolute top-[calc(50%+2.75rem)] w-[6.5rem] sm:top-[calc(50%+3.25rem)] sm:w-56"
                style={{ left: `${b.x}%`, translate: '-50% 0' }}
              >
                {/* A small frosted card so the label and link stand clear of
                    the orbit lines behind them */}
                <div
                  className={`rounded-2xl border bg-white/85 px-2.5 py-2 shadow-sm backdrop-blur-sm transition-[border-color,box-shadow] duration-300 sm:px-4 sm:py-3 ${
                    hover === b.key ? 'border-syz-violet/60 shadow-md shadow-syz-violet/20' : 'border-slate-200'
                  }`}
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-syz-muted-2 sm:text-[11px]">{b.label}</div>
                  <Link
                    to={serviceUrl(b.service.id)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold leading-snug text-syz-purple-600 hover:text-syz-violet-500 sm:whitespace-nowrap sm:text-sm"
                  >
                    {b.service.name}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            ))}

            <div
              ref={hintRef}
              className="pointer-events-none absolute inset-x-0 -bottom-2 font-mono text-[11px] uppercase tracking-[0.2em] text-syz-muted-2"
              style={{ opacity: pinned ? 1 : 0 }}
              aria-hidden="true"
            >
              Scroll to align
            </div>
          </div>

          <p className="mt-20 sm:mt-24 text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            The name is a promise. A{' '}
            <em
              ref={termRef}
              data-on="true"
              className="not-italic font-semibold text-syz-purple-600 transition-[text-shadow] duration-500 data-[on=true]:[text-shadow:0_0_18px_rgba(147,51,234,0.45)]"
            >
              syz·y·gy
            </em>{' '}
            [siz-uh-jee] is the perfect alignment of three celestial bodies. Just like a solar eclipse, AI only works when
            everything is aligned:{' '}
            {BODIES.map((b, i) => (
              <span key={b.key}>
                <span
                  ref={(el) => {
                    wordRefs.current[i] = el
                  }}
                  data-on="true"
                  {...hoverProps(b.key)}
                  className={`font-semibold text-slate-400 transition-colors duration-500 ${b.word} ${hover === b.key ? 'underline decoration-2 underline-offset-4' : ''}`}
                >
                  {b.key === 'business' ? 'your business' : b.key === 'people' ? 'people' : b.label}
                </span>
                {i === 0 ? ', ' : i === 1 ? ', and ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}

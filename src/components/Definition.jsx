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

// d: diameter in violet diameters (--v on the stage: smaller on phones); the
// logo's proportions (violet 1, white 0.8, sky 0.6). x/y: resting spot (% of
// the stage) before the body joins; line: its spot on the line; mark: its
// offset (in violet diameters) in the logo.
const BODIES = [
  { key: 'ai', label: 'AI', orb: 'violet', d: 1, x: 50, y: 16, line: 50, mark: 0, z: 2 },
  { key: 'people', label: 'People', orb: 'sky', d: 0.6, x: 84, y: 76, line: 80, mark: 0.6, z: 3 },
  { key: 'business', label: 'Your business', orb: 'white', d: 0.8, x: 16, y: 72, line: 20, mark: -0.6, z: 1 },
]
const v = (n) => `calc(var(--v) * ${n})`

const STEPS = [
  { kicker: 'syz·y·gy · [siz-uh-jee]', title: 'Three bodies. One line.' },
  { kicker: 'AI', title: 'The right tools.', service: { id: 'audit', name: 'AI Audit' } },
  { kicker: 'People', title: 'A confident team.', service: { id: 'training', name: 'AI Training' } },
  { kicker: 'Your business', title: 'Tools that pay off.', service: { id: 'custom-tools', name: 'Custom Tools & Builds' } },
  { kicker: 'Aligned', title: 'That’s Syzygy.', body: POSITIONING },
]
const LAST = STEPS.length - 1

// Scroll handling, built so every beat gets read:
// - While the section is pinned, one gesture moves exactly one beat: a wheel
//   flick, a trackpad swipe, a phone swipe or an arrow key. The momentum
//   left over from that flick is absorbed, so it can't carry the reader on
//   into the next beat, and each beat holds for at least HOLD_MS (long
//   enough for the orbs to finish moving) before another gesture counts.
// - Scrolling up from the first beat or down from the last leaves as normal.
// - Anything else that moves the page (scrollbar, Back/Next, dots) falls back
//   to the scroll position: the shown beat walks there one beat at a time,
//   DWELL_MS each, so nothing is skipped; HYSTERESIS stops flicker at a
//   boundary; and when scrolling stops mid-story the page eases to the
//   centre of the current beat.
const BEAT_VH = 60
const HOLD_MS = 1100
const QUIET_MS = 160 // a pause this long in wheel events ends a gesture
const SWIPE_PX = 30
const DWELL_MS = 1000
const HYSTERESIS = 0.15
const SETTLE_MS = 220

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

const isTyping = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]')

export default function Definition() {
  const sectionRef = useRef(null)
  const [step, setStep] = useState(LAST)
  const [reducedMotion, setReducedMotion] = useState(false)
  const reducedRef = useRef(false)
  const targetRef = useRef(LAST) // the beat the scroll position asks for
  const aimRef = useRef(null) // the beat a button click is scrolling to

  // Where the section's scroll travel starts, how long it is, and where the
  // reader is in it (0 to 1).
  const measure = () => {
    const section = sectionRef.current
    const r = section.getBoundingClientRect()
    const travel = Math.max(1, r.height - window.innerHeight)
    return { r, travel, top: r.top + window.scrollY, p: clamp(-r.top / travel, 0, 0.999) }
  }

  const beatTop = (i) => {
    const { top, travel } = measure()
    return top + travel * ((i + 0.5) / STEPS.length)
  }

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotionPreference = () => {
      reducedRef.current = motionQuery.matches
      setReducedMotion(motionQuery.matches)
    }
    syncMotionPreference()
    motionQuery.addEventListener?.('change', syncMotionPreference)

    let shown = LAST
    let lastChange = 0
    let raf = 0
    let chaseTimer = 0
    let settleTimer = 0

    const show = (i) => {
      shown = i
      lastChange = performance.now()
      setStep(i)
    }

    let gestureAt = 0 // when the current beat was entered by a gesture
    let wasPinned = false

    const isPinned = (r = measure().r) => {
      const pinned = r.top <= 1 && r.bottom >= window.innerHeight - 1
      // Arriving in the story starts a hold, so the flick that brought the
      // reader here can't also skip the first beat they see.
      if (pinned && !wasPinned) gestureAt = performance.now()
      wasPinned = pinned
      return pinned
    }

    // ---- Scroll-position fallback -------------------------------------

    const chase = () => {
      chaseTimer = 0
      const target = targetRef.current
      if (shown === target) return
      const wait = DWELL_MS - (performance.now() - lastChange)
      if (wait > 0) {
        chaseTimer = window.setTimeout(chase, wait)
        return
      }
      show(shown + Math.sign(target - shown))
      if (shown !== target) chaseTimer = window.setTimeout(chase, DWELL_MS)
    }

    const update = (instant = false) => {
      raf = 0
      const { r, p } = measure()
      isPinned(r)
      const raw = p * STEPS.length
      let target = targetRef.current
      if (instant) target = Math.floor(raw)
      else if (raw >= target + 1 + HYSTERESIS || raw < target - HYSTERESIS) target = Math.floor(raw)
      target = clamp(target, 0, LAST)
      targetRef.current = target

      // Off screen, or reduced motion: no need to play beats, just match.
      const visible = r.bottom > 0 && r.top < window.innerHeight
      if (instant || !visible || reducedRef.current) {
        window.clearTimeout(chaseTimer)
        chaseTimer = 0
        if (shown !== target) show(target)
        return
      }
      if (!chaseTimer) chase()
    }

    // ---- One gesture, one beat ----------------------------------------

    let lastWheel = 0
    let lastWheelAbs = 0
    let releasedUntilQuiet = false // let a flick leaving the story run out
    let touchY = null
    let touchStepped = false
    let touchReleased = false

    const held = () => performance.now() - gestureAt < HOLD_MS

    // Moving out of the story: up from the first beat, down from the last.
    const leaving = (dir) => (dir < 0 && shown === 0) || (dir > 0 && shown === LAST)

    const stepBy = (dir) => {
      const next = clamp(shown + dir, 0, LAST)
      gestureAt = performance.now()
      if (next === shown) return
      window.clearTimeout(chaseTimer)
      chaseTimer = 0
      targetRef.current = next
      aimRef.current = null
      show(next)
      window.scrollTo({ top: beatTop(next), behavior: 'instant' })
    }

    const onWheel = (e) => {
      if (reducedRef.current || e.ctrlKey || !e.deltaY) return // ctrl+wheel is pinch zoom
      const now = performance.now()
      const abs = Math.abs(e.deltaY)
      // A new gesture: after a pause, or a push harder than the decaying
      // momentum of the last one.
      const fresh = now - lastWheel > QUIET_MS || abs > lastWheelAbs * 1.4 + 4
      lastWheel = now
      lastWheelAbs = abs
      if (fresh) releasedUntilQuiet = false
      if (releasedUntilQuiet || !isPinned()) return

      const dir = Math.sign(e.deltaY)
      if (!held() && fresh && leaving(dir)) {
        releasedUntilQuiet = true
        return
      }
      e.preventDefault()
      if (!held() && fresh) stepBy(dir)
    }

    const onTouchStart = (e) => {
      window.clearTimeout(settleTimer)
      touchY = e.touches[0]?.clientY ?? null
      touchStepped = false
      touchReleased = false
    }

    const onTouchMove = (e) => {
      if (reducedRef.current || touchY === null || touchReleased || e.touches.length > 1) return
      if (!isPinned()) return
      // Claim the swipe from its very first move: once the browser starts
      // scrolling natively it stops letting the page cancel the swipe.
      const dy = touchY - e.touches[0].clientY
      const dir = Math.sign(dy)
      if (dir && !touchStepped && !held() && leaving(dir)) {
        touchReleased = true
        return
      }
      if (e.cancelable) e.preventDefault()
      if (!touchStepped && !held() && Math.abs(dy) > SWIPE_PX) {
        touchStepped = true
        stepBy(dir)
      }
    }

    const onTouchEnd = () => {
      touchY = null
      onScroll()
    }

    const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': 1 }
    const onKeyDown = (e) => {
      let dir = KEYS[e.key]
      if (!dir || reducedRef.current || e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return
      if (e.key === ' ') {
        if (e.target?.closest?.('button, a, summary')) return // space presses buttons
        if (e.shiftKey) dir = -1
      }
      if (!isPinned() || leaving(dir)) return
      e.preventDefault()
      if (!held()) stepBy(dir)
    }

    // ---- When scrolling stops -----------------------------------------

    const settle = () => {
      settleTimer = 0
      aimRef.current = null
      if (touchY !== null || reducedRef.current) return
      // Someone dragging the scroll rocket (ScrollRocket.jsx) is steering.
      if (document.documentElement.classList.contains('rocket-dragging')) return
      const { p } = measure()
      const half = 0.5 / STEPS.length
      if (p <= half || p >= 1 - half - 0.001) return // entering or leaving: leave them be
      const goal = beatTop(targetRef.current)
      if (Math.abs(goal - window.scrollY) > 6) window.scrollTo({ top: goal, behavior: 'smooth' })
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => update())
      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(settle, SETTLE_MS)
    }
    // Phones fire resize whenever the address bar slides in or out while
    // scrolling; only a real width change (rotation, window resize) should
    // snap the beat. Height-only changes go through the normal walk.
    let lastWidth = window.innerWidth
    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth
      lastWidth = window.innerWidth
      if (widthChanged) update(true)
      else onScroll()
    }

    update(true)
    gestureAt = 0 // landing mid-story on load isn't an arrival to hold
    const passive = { passive: true }
    const active = { passive: false }
    window.addEventListener('scroll', onScroll, passive)
    window.addEventListener('resize', onResize)
    // The wheel and touchmove listeners have to be non-passive to hold a
    // beat, and a non-passive listener on window makes the browser wait on
    // the main thread before every scroll frame, site wide. So they're only
    // attached while the story is on (or about to come on) screen; the rest
    // of the page keeps fast, passive scrolling, which matters most on phones.
    let claiming = false
    const claim = (on) => {
      if (on === claiming) return
      claiming = on
      const fn = on ? 'addEventListener' : 'removeEventListener'
      window[fn]('wheel', onWheel, active)
      window[fn]('touchmove', onTouchMove, active)
    }
    const io =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => claim(entry.isIntersecting), { rootMargin: '50% 0px' })
        : null
    if (io) io.observe(sectionRef.current)
    else claim(true)
    window.addEventListener('touchstart', onTouchStart, passive)
    window.addEventListener('touchend', onTouchEnd, passive)
    window.addEventListener('touchcancel', onTouchEnd, passive)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(chaseTimer)
      window.clearTimeout(settleTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      io?.disconnect()
      claim(false)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('keydown', onKeyDown)
      motionQuery.removeEventListener?.('change', syncMotionPreference)
    }
  }, [])

  const behavior = () => (reducedRef.current ? 'auto' : 'smooth')

  const goTo = (i) => {
    aimRef.current = i
    window.scrollTo({ top: beatTop(i), behavior: behavior() })
  }

  // Buttons step from where the reader is headed, so quick repeat clicks
  // each move one beat instead of repeating the same one.
  const from = () => aimRef.current ?? targetRef.current
  const previousStep = () => goTo(Math.max(0, from() - 1))
  const nextStep = () => {
    if (from() < LAST) return goTo(from() + 1)
    // Last beat: carry on down the page instead of a dead, disabled button.
    const next = sectionRef.current.nextElementSibling
    if (next) next.scrollIntoView({ behavior: behavior(), block: 'start' })
  }

  const formed = step === LAST

  return (
    <section
      id="definition"
      ref={sectionRef}
      className="relative"
      style={{ height: `calc(100vh + ${STEPS.length * BEAT_VH}vh)` }}
    >
      <div className="sticky top-0 flex h-screen h-svh flex-col overflow-x-clip px-6 pt-24 pb-6 [@media(max-height:720px)]:pt-20 [@media(max-height:640px)]:!pt-[4.75rem] [@media(max-height:640px)]:!pb-3">
        {/* Light that brightens as the bodies come together */}
        <div
          className="absolute left-1/2 top-[45%] -z-10 h-[30rem] w-[48rem] max-w-[140%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000"
          style={{
            background: 'radial-gradient(closest-side, rgba(139,92,246,0.22), rgba(14,165,233,0.08) 60%, transparent)',
            opacity: 0.35 + (Math.min(step, 4) / 4) * 0.65,
          }}
          aria-hidden="true"
        />

        <div className="m-auto w-full max-w-4xl text-center">
          <h2 className="text-3xl font-extrabold sm:text-4xl tracking-tight text-syz-ink md:text-5xl [@media(max-height:640px)]:text-2xl">
            What is <span className="brand-text">Syzygy</span>?
          </h2>

          {/* The stage: one line, the logo's three bodies */}
          <div className="relative mx-auto mt-8 h-56 w-full max-w-2xl [--v:56px] sm:h-64 sm:[--v:76px] [@media(max-height:720px)]:mt-4 [@media(max-height:720px)]:h-44 [@media(max-height:640px)]:!mt-1 [@media(max-height:640px)]:!h-32 [@media(max-height:640px)]:[--v:44px]" aria-hidden="true">
            <div className="absolute inset-x-[8%] top-1/2 h-px -translate-y-1/2 bg-slate-300/70" />
            <div
              className="brand-fill absolute inset-x-[8%] top-1/2 h-[3px] origin-center -translate-y-1/2 rounded-full transition-[transform,opacity] duration-700"
              style={{ transform: `scaleX(${step >= 3 ? 1 : step / 3})`, opacity: step ? 1 : 0 }}
            />
            {BODIES.map((b, i) => {
              const on = step > i
              const current = step === i + 1
              const left = formed ? `calc(50% + ${v(b.mark)})` : on ? `${b.line}%` : `${b.x}%`
              const top = on ? '50%' : `${b.y}%`
              return (
                <div
                  key={b.key}
                  className="absolute transition-[left,top] duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                  style={{ left, top, zIndex: b.z }}
                >
                  <div
                    className={`-translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-500 ${on ? `orb-${b.orb}` : 'orb-ghost'} ${current ? 'scale-125' : ''}`}
                    style={{ width: v(b.d), height: v(b.d) }}
                  />
                  <div
                    className={`absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap text-sm font-semibold transition-all duration-500 ${
                      formed ? 'opacity-0' : on ? 'text-syz-ink' : 'text-slate-500'
                    }`}
                    style={{ marginTop: `calc(${v(b.d / 2)} + 14px)` }}
                  >
                    {b.label}
                  </div>
                </div>
              )
            })}
            {/* The wordmark appears under the finished mark */}
            <div
              className={`absolute inset-x-0 top-[calc(50%+var(--v)*0.5+1rem)] text-lg font-semibold tracking-[0.45em] text-syz-ink transition-all duration-700 ${
                formed ? 'opacity-100 translate-y-0 delay-500' : 'opacity-0 translate-y-2'
              }`}
            >
              SYZYGY
            </div>
          </div>

          {/* A few words per step, cross-fading in place */}
          <div className="mt-6 grid [@media(max-height:720px)]:mt-3 [@media(max-height:640px)]:!mt-1" aria-live="polite" aria-atomic="true">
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
                  style={{
                    // Outgoing beat clears quickly before the next one fades in,
                    // so two beats' text never overlap mid-change.
                    transition: reducedMotion
                      ? 'none'
                      : i === step
                        ? 'opacity 400ms ease 180ms, transform 500ms ease 180ms'
                        : 'opacity 160ms ease, transform 300ms ease',
                  }}
                >
                  <div className="text-sm font-semibold text-syz-purple-600">{s.kicker}</div>
                  <h3 className="mt-1 text-3xl font-bold tracking-tight text-syz-ink md:text-4xl">{s.title}</h3>
                  {s.body && <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed sm:text-base text-syz-muted">{s.body}</p>}
                  {s.service && (
                    <Link
                      to={serviceUrl(s.service.id)}
                      tabIndex={active ? undefined : -1}
                      className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
                    >
                      {s.service.name}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              )
            })}
            {/* First beat only, in the room the last beat's words will use:
                tell people the story moves when they scroll. */}
            <div
              className={`col-start-1 row-start-1 flex flex-col items-center gap-1 self-end text-xs font-semibold text-syz-muted transition-opacity duration-500 ${
                step === 0 ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
              aria-hidden="true"
            >
              Scroll to align them
              <span className="text-base leading-none motion-safe:animate-bounce">↓</span>
            </div>
          </div>

          {/* Explicit controls make the story usable without precise scrolling. */}
          <nav className="mt-8 flex items-center justify-center gap-1 sm:gap-2 [@media(max-height:720px)]:mt-5 [@media(max-height:640px)]:!mt-2" aria-label="What is Syzygy story steps">
            <button
              type="button"
              onClick={previousStep}
              disabled={step === 0}
              className="min-h-11 rounded-full border border-slate-300 bg-white/80 px-4 text-sm font-semibold text-syz-ink shadow-sm transition-colors hover:border-syz-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous step"
            >
              <span aria-hidden="true">←</span>
              <span className="hidden sm:inline"> Back</span>
            </button>

            <div className="flex items-center justify-center" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
              {STEPS.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Step ${i + 1} of ${STEPS.length}: ${s.title}`}
                  aria-current={i === step ? 'step' : undefined}
                  className="flex h-11 w-7 items-center justify-center sm:w-8"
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
              className={`min-h-11 rounded-full px-4 text-sm font-semibold shadow-sm transition-colors ${
                step === LAST
                  ? 'brand-fill text-white'
                  : 'border border-slate-300 bg-white/80 text-syz-ink hover:border-syz-purple-400'
              }`}
              aria-label={step === LAST ? 'Continue to the next section' : 'Next step'}
            >
              {step === LAST ? (
                <>
                  Continue <span aria-hidden="true">↓</span>
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">Next </span>
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </nav>
        </div>
      </div>
    </section>
  )
}

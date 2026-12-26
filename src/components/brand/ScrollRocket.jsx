import { useEffect, useRef, useState } from 'react'
import RocketArt from './RocketArt'

// The scroll bar, as a rocket (desktop only). It rides a thin track down the
// right edge: top of the track is the top of the page, bottom is the bottom.
// Scrolling down, it points down and flies down with its engine lit;
// scrolling up, it turns and flies up. When scrolling stops it fades away.
// Like a scroll bar it can be dragged, and a click on the right edge jumps
// there; hovering the edge brings it back. The native scroll bar is hidden on
// the same screens (src/styles/scroll-rocket.css).
//
// Moves by writing styles once per frame: no React render while scrolling,
// no layout reads in the frame loop, and the rocket eases after the page.

const DESKTOP = '(min-width: 768px) and (hover: hover) and (pointer: fine)'
const TOP = 104 // px below the viewport top: clears the header
const BOTTOM = 28
const ROCKET = 44 // the rocket's length once turned upright
const IDLE_MS = 900

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))

export default function ScrollRocket() {
  const [enabled, setEnabled] = useState(false)
  const rootRef = useRef(null)
  const rocketRef = useRef(null)
  const turnRef = useRef(null)
  const fillRef = useRef(null)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP)
    const sync = () => setEnabled(query.matches)
    sync()
    query.addEventListener?.('change', sync)
    return () => query.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    const root = rootRef.current
    const rocket = rocketRef.current
    const turn = turnRef.current
    const fill = fillRef.current
    const flame = root.querySelector('.scroll-rocket-flame')
    const html = document.documentElement
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Measured once and on resize, never inside the frame loop.
    let max = 0
    let lo = 0
    let hi = 0
    const measure = () => {
      max = Math.max(0, html.scrollHeight - window.innerHeight)
      lo = TOP + ROCKET / 2
      hi = Math.max(lo, window.innerHeight - BOTTOM - ROCKET / 2)
    }

    // The rocket eases toward where the page is (a critically damped
    // follow), so wheel notches and jumps become one smooth glide instead of
    // hops. Dragging skips the easing so it stays under the pointer.
    let shown = 0 // eased progress 0..1
    let lastY = window.scrollY
    let lastT = performance.now()
    let speed = 0 // eased px/ms
    let travel = 0 // px moved against the current heading
    let up = false
    let raf = 0
    let idleTimer = 0
    let hovering = false
    let dragging = false
    let on = false
    let moving = false

    const setOn = (v) => {
      if (v !== on) root.classList.toggle('is-on', (on = v))
    }
    const setMoving = (v) => {
      if (v !== moving) root.classList.toggle('is-moving', (moving = v))
    }

    const paint = () => {
      rocket.style.transform = `translate3d(0, ${(lo + (hi - lo) * shown).toFixed(2)}px, 0)`
      fill.style.transform = `scaleY(${shown.toFixed(4)})`
    }

    const frame = (now) => {
      raf = 0
      const dt = Math.min(64, now - lastT || 16)
      lastT = now
      const y = window.scrollY
      const target = max ? clamp(y / max) : 0

      // Heading: turn only after a few px of steady travel the other way, so
      // trackpad jitter and the last tick of momentum never flip the rocket.
      const dy = y - lastY
      lastY = y
      if (dy !== 0) {
        if (dy < 0 !== up) {
          travel += Math.abs(dy)
          if (travel > 8) {
            up = dy < 0
            travel = 0
            turn.classList.toggle('is-up', up)
          }
        } else travel = 0
      }

      // Thrust follows speed: a long flame when flying fast, a flicker when slow.
      speed += (Math.abs(dy) / dt - speed) * (1 - Math.exp(-dt / 120))
      const thrust = clamp(0.25 + speed * 0.5, 0.25, 1)
      flame.style.transform = `translateY(-50%) scaleX(${thrust.toFixed(3)})`

      if (dragging || still.matches) shown = target
      else shown += (target - shown) * (1 - Math.exp(-dt / 90))
      if (Math.abs(target - shown) < 0.0005) shown = target
      paint()

      // Keep going until the rocket has caught up and the flame has settled.
      if (shown !== target || speed > 0.01) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) {
        lastT = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    const scheduleHide = () => {
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        setMoving(false)
        if (!hovering && !dragging) setOn(false)
      }, IDLE_MS)
    }

    const onScroll = () => {
      if (max <= 0) return // nothing to scroll: no scroll bar
      setOn(true)
      setMoving(true)
      kick()
      scheduleHide()
    }
    const onResize = () => {
      measure()
      kick()
    }

    // Dragging the rocket or clicking the edge works like a scroll bar.
    const scrollToPointer = (clientY) => {
      const p = hi > lo ? clamp((clientY - lo) / (hi - lo)) : 0
      window.scrollTo({ top: p * max, behavior: 'instant' })
    }
    const onPointerDown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      measure()
      dragging = true
      html.classList.add('rocket-dragging')
      e.currentTarget.setPointerCapture?.(e.pointerId)
      scrollToPointer(e.clientY)
    }
    const onPointerMove = (e) => {
      if (dragging) scrollToPointer(e.clientY)
    }
    const onPointerUp = () => {
      if (!dragging) return
      dragging = false
      html.classList.remove('rocket-dragging')
      scheduleHide()
    }
    const onEnter = () => {
      hovering = true
      measure()
      if (max > 0) setOn(true)
      kick()
    }
    const onLeave = () => {
      hovering = false
      scheduleHide()
    }

    const grips = root.querySelectorAll('[data-rocket-grip]')
    grips.forEach((el) => {
      el.addEventListener('pointerdown', onPointerDown)
      el.addEventListener('pointermove', onPointerMove)
      el.addEventListener('pointerup', onPointerUp)
      el.addEventListener('pointercancel', onPointerUp)
      el.addEventListener('pointerenter', onEnter)
      el.addEventListener('pointerleave', onLeave)
    })

    // Page height changes (images loading, FAQ opening, route changes)
    // without a window resize, so watch the body too.
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null
    ro?.observe(document.body)

    measure()
    shown = max ? clamp(window.scrollY / max) : 0
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(idleTimer)
      ro?.disconnect()
      html.classList.remove('rocket-dragging')
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      grips.forEach((el) => {
        el.removeEventListener('pointerdown', onPointerDown)
        el.removeEventListener('pointermove', onPointerMove)
        el.removeEventListener('pointerup', onPointerUp)
        el.removeEventListener('pointercancel', onPointerUp)
        el.removeEventListener('pointerenter', onEnter)
        el.removeEventListener('pointerleave', onLeave)
      })
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={rootRef} className="scroll-rocket" aria-hidden="true">
      {/* The right edge: hover to call the rocket back, click to jump. */}
      <div data-rocket-grip className="scroll-rocket-edge" />
      <div className="scroll-rocket-track" style={{ top: TOP, bottom: BOTTOM }}>
        <div ref={fillRef} className="scroll-rocket-fill brand-fill" />
      </div>
      <div ref={rocketRef} className="scroll-rocket-ship">
        <div data-rocket-grip ref={turnRef} className="scroll-rocket-turn">
          <div className="scroll-rocket-flame brand-fill" />
          <RocketArt />
        </div>
      </div>
    </div>
  )
}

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
// Moves by writing styles once per frame: no React render while scrolling.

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
    const html = document.documentElement

    let lastY = window.scrollY
    let raf = 0
    let idleTimer = 0
    let hovering = false
    let dragging = false

    const range = () => {
      const lo = TOP + ROCKET / 2
      const hi = window.innerHeight - BOTTOM - ROCKET / 2
      return { lo, hi: Math.max(lo, hi) }
    }
    const maxScroll = () => Math.max(0, html.scrollHeight - window.innerHeight)

    const place = () => {
      raf = 0
      const max = maxScroll()
      const p = max ? clamp(window.scrollY / max) : 0
      const { lo, hi } = range()
      rocketRef.current.style.transform = `translate3d(0, ${lo + (hi - lo) * p}px, 0)`
      fillRef.current.style.transform = `scaleY(${p})`

      const dy = window.scrollY - lastY
      lastY = window.scrollY
      if (Math.abs(dy) >= 1) turnRef.current.classList.toggle('is-up', dy < 0)
    }

    const show = (moving) => {
      if (maxScroll() <= 0) return // nothing to scroll: no scroll bar
      root.classList.add('is-on')
      root.classList.toggle('is-moving', moving)
    }

    const scheduleHide = () => {
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        root.classList.remove('is-moving')
        if (!hovering && !dragging) root.classList.remove('is-on')
      }, IDLE_MS)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place)
      show(true)
      scheduleHide()
    }

    // Dragging the rocket or clicking the edge works like a scroll bar.
    const scrollToPointer = (clientY) => {
      const { lo, hi } = range()
      const p = hi > lo ? clamp((clientY - lo) / (hi - lo)) : 0
      window.scrollTo({ top: p * maxScroll(), behavior: 'instant' })
    }
    const onPointerDown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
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
      place()
      show(false)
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
    place()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(idleTimer)
      html.classList.remove('rocket-dragging')
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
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

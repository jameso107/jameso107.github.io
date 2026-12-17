import { useEffect, useRef, useState } from 'react'

// Counts from 0 up to `target` the first time the element scrolls into view.
// The server render (and the prerendered HTML) shows the final number, so
// crawlers and no-JS visitors read the real figure; reduced motion skips the
// count entirely.
export default function useCountUp(target, { duration = 1400 } = {}) {
  const ref = useRef(null)
  const [value, setValue] = useState(target)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver !== 'function') return undefined
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    } catch {
      /* no matchMedia: count anyway */
    }

    // Already on screen at mount: leave the final number rather than flash 0.
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight && r.bottom > 0) return undefined

    setValue(0)
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / duration)
          const eased = 1 - Math.pow(1 - p, 3)
          setValue(Math.round(target * eased))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [target, duration])

  return [ref, value]
}

export function CountUp({ value, suffix = '', className = '' }) {
  const [ref, n] = useCountUp(value)
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {n}
      {suffix}
    </span>
  )
}

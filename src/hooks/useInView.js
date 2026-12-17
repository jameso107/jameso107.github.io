import { useEffect, useRef } from 'react'

// Scroll-in for a section: if it starts below the fold, mark it .will-rise
// (its .rise children wait out of sight), then .is-in once it scrolls into
// view. A section already on screen at mount is left alone, so nothing
// flashes. See the .rise rules in index.css.
export default function useInView({ threshold = 0.25 } = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver !== 'function') return undefined
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight * 0.9) return undefined

    el.classList.add('will-rise')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.classList.add('is-in')
        io.disconnect()
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])

  return ref
}

import { useEffect, useRef } from 'react'

// Scroll-in for a section. Put the returned ref on the section and give the
// pieces that should settle in the .rise class (plus style={{ '--i': n }} to
// stagger them). Everything is visible by default; the hook only hides a
// section's .rise children while the section is waiting below the fold, so
// any failure (no JS, an error, a missing ref) leaves the content showing.
//
//   1. On mount the section is marked data-reveal (dev check, see below).
//   2. If it's below the fold, or not laid out yet (display:none during the
//      homepage intro), it gets .will-rise and its .rise children wait.
//   3. It gets .is-in, and they settle, as soon as any of these happens:
//        - enough of it is on screen: a quarter of it, or 15% of the
//          viewport for sections taller than the screen (so a tall section
//          on a short phone still triggers);
//        - it's already above the viewport (a jump past it, a restored
//          scroll position), so nothing is ever left hidden behind you;
//        - focus moves into it (keyboard users never tab onto invisible
//          links);
//        - the page is printed.
//   Reduced motion skips all of this: the content simply stays visible.
//
// `threshold` is accepted for older call sites but no longer needed.
const VIEWPORT_SHARE = 0.15
const ELEMENT_SHARE = 0.25
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20)

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export default function useInView() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    el.dataset.reveal = ''
    if (typeof IntersectionObserver !== 'function' || prefersReducedMotion()) return undefined
    if (el.classList.contains('is-in')) return undefined

    const r = el.getBoundingClientRect()
    const laidOut = r.width > 0 || r.height > 0
    // On screen at mount: leave it alone, so nothing flashes.
    if (laidOut && r.top < window.innerHeight * 0.9) return undefined

    el.classList.add('will-rise')

    let io
    const cleanup = () => {
      io?.disconnect()
      el.removeEventListener('focusin', reveal)
      window.removeEventListener('beforeprint', reveal)
    }
    function reveal() {
      el.classList.add('is-in')
      cleanup()
    }

    // The root is stretched far upward, so a section that ends up above the
    // viewport counts as "intersecting" and fires a callback even when it was
    // jumped over in one go (End key, an anchor link, a restored scroll).
    // How much is actually on screen is worked out here from its box.
    io = new IntersectionObserver(
      ([entry]) => {
        const box = entry.boundingClientRect
        if (box.width === 0 && box.height === 0) return // still display:none
        if (box.bottom <= 0) return reveal() // already scrolled past it
        const vh = window.innerHeight
        const onScreen = Math.min(box.bottom, vh) - Math.max(box.top, 0)
        const needed = Math.min(box.height * ELEMENT_SHARE, vh * VIEWPORT_SHARE)
        if (onScreen >= needed - 1) reveal()
      },
      { threshold: STEPS, rootMargin: '100000px 0px 0px 0px' },
    )
    io.observe(el)
    el.addEventListener('focusin', reveal)
    window.addEventListener('beforeprint', reveal)

    return cleanup
  }, [])

  return ref
}

// Development check: a .rise element outside any useInView section never
// animates. That's harmless (it just shows), but it's almost always a missing
// ref, so say so in the console.
if (import.meta.env?.DEV && typeof window !== 'undefined') {
  let timer = 0
  const check = () => {
    const orphans = [...document.querySelectorAll('.rise')].filter((n) => !n.closest('[data-reveal]'))
    if (orphans.length) {
      console.warn(
        `[useInView] ${orphans.length} .rise element(s) aren't inside a section using useInView(), so they won't animate:`,
        orphans,
      )
    }
  }
  new MutationObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(check, 1500)
  }).observe(document.documentElement, { childList: true, subtree: true })
}

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Pauses the site's never-ending CSS animations (brand colour cycle, aurora,
// floating orbs, shine) while their section is off screen, so the browser
// isn't repainting things nobody can see. Each section gets data-offscreen
// while it's out of view; src/styles/offscreen.css pauses the looping
// animations inside it. One-off entrance animations are left alone.
const WATCHED = 'main > *, main section, footer, [data-pause-offscreen]'

export default function PauseOffscreen() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return undefined
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute('data-offscreen', !isIntersecting)
        }
      },
      // Resume a little before a section scrolls in, so it's already moving.
      { rootMargin: '200px 0px' },
    )
    const els = document.querySelectorAll(WATCHED)
    els.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      els.forEach((el) => el.removeAttribute('data-offscreen'))
    }
  }, [pathname])

  return null
}

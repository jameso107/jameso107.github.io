import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    // Land at the very top on every route change, or on the anchored section
    // when the URL carries a hash (e.g. /services/#audit from an article CTA).
    // The homepage is the entrance state: always start with the headline
    // animation instead of reopening at a previous /#results position. The
    // one exception is /#contact, where every "Start a project" link points:
    // that lands on the "Ready to align" form.
    // (Section top padding already clears the fixed header, so no offset is needed.)
    let id = ''
    try {
      id = hash ? decodeURIComponent(hash.slice(1)) : ''
    } catch {
      id = hash.slice(1) // malformed escape in the URL: use it as written
    }
    const wanted = pathname === '/' && id !== 'contact' ? '' : id
    let raf = 0
    const scrollTimer = setTimeout(() => {
      if (pathname === '/' && window.location.hash) {
        window.history.replaceState(null, '', `${pathname}${window.location.search}`)
      }
      if (!wanted) {
        window.scrollTo(0, 0)
        return
      }
      // The anchored section may mount a frame or two after the route does
      // (slow phones, the homepage intro): look for it for a short while
      // before giving up and showing the top of the page.
      let tries = 0
      const seek = () => {
        const target = document.getElementById(wanted)
        if (target) target.scrollIntoView({ block: 'start' })
        else if (++tries < 20) raf = requestAnimationFrame(seek)
        else window.scrollTo(0, 0)
      }
      seek()
    }, 0)

    return () => {
      clearTimeout(scrollTimer)
      cancelAnimationFrame(raf)
    }
  }, [pathname, hash])

  return null
}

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
    const scrollTimer = setTimeout(() => {
      if (pathname === '/' && window.location.hash) {
        window.history.replaceState(null, '', `${pathname}${window.location.search}`)
      }
      const id = hash ? decodeURIComponent(hash.slice(1)) : ''
      const target = pathname === '/' && id !== 'contact' ? null : (id ? document.getElementById(id) : null)
      if (target) {
        target.scrollIntoView({ block: 'start' })
      } else {
        window.scrollTo(0, 0)
      }
    }, 0)

    return () => clearTimeout(scrollTimer)
  }, [pathname, hash])

  return null
}

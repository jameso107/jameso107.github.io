import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { START_PROJECT_HREF } from '../data/routeMeta'
import '../styles/nav-active.css'

// Drives both the desktop nav and the mobile menu, so the two can't drift.
// Trailing slashes match the canonical URLs GitHub Pages serves with a 200, so
// a crawler following these links never has to take the /path -> /path/ 301.
export const navLinks = [
  { to: '/services/', label: 'Services' },
  { to: '/insights/', label: 'Insights' },
  { to: '/team/', label: 'Our Team' },
]

// A link is current on its own page and on anything nested under it, so
// /insights/<slug> still lights up "Insights". Trailing slashes are ignored.
const trimSlash = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)
const isCurrent = (pathname, to) => {
  const here = trimSlash(pathname.toLowerCase())
  const base = trimSlash(to.toLowerCase())
  return here === base || here.startsWith(`${base}/`)
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    // Passive, and React skips the re-render unless the value flips.
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close the mobile menu on any navigation (links, Back) and on Escape.
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!isMenuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setIsMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isMenuOpen])

  const handleLogoClick = (e) => {
    // Returning home is navigation only; the opening is persistent and must
    // never replay or reload the page.
    setIsMenuOpen(false)
    if (location.pathname === '/') {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <header className={`sticky top-0 inset-x-0 z-50 transition-all duration-300 backdrop-blur-xl ${scrolled ? 'header-glass-scrolled' : 'header-glass'}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div className={`glass rounded-2xl shadow-lg flex items-center justify-between p-3 transition-all duration-300 ${scrolled ? 'border-slate-300 shadow-2xl' : ''}`}>
          <Link to="/" onClick={handleLogoClick} className="flex items-center gap-3 group" aria-label="Syzygy home">
            <div data-intro-logo className="group-hover:scale-110 transition-transform duration-300">
              <Logo size="md" />
            </div>
            <span data-intro-fade className="font-semibold tracking-wide text-lg text-slate-900">SYZYGY</span>
          </Link>
          <nav data-intro-fade className="hidden md:flex items-center gap-4 lg:gap-5 text-sm" aria-label="Primary">
            <MotionConfig reducedMotion="user">
              <div className="flex items-center gap-1">
                {navLinks.map((link) => {
                  const current = isCurrent(location.pathname, link.to)
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      aria-current={current ? 'page' : undefined}
                      className="nav-link whitespace-nowrap"
                    >
                      {current && (
                        <motion.span
                          layoutId="nav-active-pill"
                          className="nav-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          aria-hidden="true"
                        />
                      )}
                      {link.label}
                    </Link>
                  )
                })}
              </div>
            </MotionConfig>
            <a
              href={START_PROJECT_HREF}
              className="inline-flex items-center rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-2.5 font-medium text-white hover:from-violet-600 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50"
            >
              Start a Project
            </a>
            <ThemeToggle />
          </nav>
          <div data-intro-fade className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-all duration-200"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-6" aria-hidden="true">
                <path d="M3 6h18M3 12h18M3 18h18"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-reveal">
          <div className="glass mt-2 rounded-2xl p-4 space-y-2 border-slate-300">
            {navLinks.map((link) => {
              const current = isCurrent(location.pathname, link.to)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={current ? 'page' : undefined}
                  className="nav-row"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {current && <span className="nav-dot" aria-hidden="true" />}
                  {link.label}
                </Link>
              )
            })}
            <a
              href={START_PROJECT_HREF}
              onClick={() => setIsMenuOpen(false)}
              className="block py-2.5 px-3 rounded-lg hover:bg-slate-100 transition-colors duration-200"
            >
              Start a Project
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

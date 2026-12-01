import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import { START_PROJECT_HREF } from '../data/routeMeta'

// Drives both the desktop nav and the mobile menu, so the two can't drift.
// Trailing slashes match the canonical URLs GitHub Pages serves with a 200, so
// a crawler following these links never has to take the /path -> /path/ 301.
export const navLinks = [
  { to: '/services/', label: 'Services' },
  { to: '/insights/', label: 'Insights' },
  { to: '/team/', label: 'Our Team' },
  { to: '/careers/', label: 'Careers' },
]

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogoClick = (e) => {
    // If on homepage, replay animation by clearing sessionStorage and reloading
    if (location.pathname === '/') {
      e.preventDefault()
      try {
        sessionStorage.removeItem('openingAnimationShown')
      } catch {
        /* storage blocked */
      }
      window.location.reload()
    }
  }

  return (
    <header className={`sticky top-0 inset-x-0 z-50 transition-all duration-300 backdrop-blur-xl ${scrolled ? 'header-glass-scrolled' : 'header-glass'}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div className={`glass rounded-2xl shadow-lg flex items-center justify-between p-3 transition-all duration-300 ${scrolled ? 'border-slate-300 shadow-2xl' : ''}`}>
          <Link to="/" onClick={handleLogoClick} className="flex items-center gap-3 group" aria-label="Syzygy home">
            {/* data-intro-*: the homepage opening animation flies its bodies
                onto this logo, then fades the rest of the bar in. */}
            <div data-intro-logo className="group-hover:scale-110 transition-transform duration-300">
              <Logo size="md" />
            </div>
            <span data-intro-fade className="font-semibold tracking-wide text-lg text-slate-900">SYZYGY</span>
          </Link>
          <nav data-intro-fade className="hidden md:flex items-center gap-5 lg:gap-6 text-sm" aria-label="Primary">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-slate-600 hover:text-syz-purple-600 relative group transition-colors duration-200 whitespace-nowrap"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-syz-violet to-syz-sky group-hover:w-full transition-all duration-300"></span>
              </Link>
            ))}
            <a
              href={START_PROJECT_HREF}
              className="inline-flex items-center rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-2.5 font-medium text-white hover:from-violet-600 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50"
            >
              Start a Project
            </a>
          </nav>
          <button 
            data-intro-fade
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-all duration-200"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-6" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18"/>
            </svg>
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-reveal">
          <div className="glass mt-2 rounded-2xl p-4 space-y-2 border-slate-300">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block py-2.5 px-3 rounded-lg hover:bg-slate-100 transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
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

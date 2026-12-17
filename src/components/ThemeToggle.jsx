import { useEffect, useState } from 'react'

const THEME_KEY = 'syz-theme'

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light'
  if (window.innerWidth < 768) return 'light'
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    /* storage blocked */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    setTheme(getInitialTheme())
    const desktopQuery = window.matchMedia('(min-width: 768px)')
    const systemQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const syncFromEnvironment = () => {
      if (!desktopQuery.matches) {
        setTheme('light')
        return
      }
      try {
        const saved = localStorage.getItem(THEME_KEY)
        if (saved === 'dark' || saved === 'light') {
          setTheme(saved)
          return
        }
      } catch {
        /* storage blocked */
      }
      setTheme(systemQuery.matches ? 'dark' : 'light')
    }

    desktopQuery.addEventListener('change', syncFromEnvironment)
    systemQuery.addEventListener('change', syncFromEnvironment)
    return () => {
      desktopQuery.removeEventListener('change', syncFromEnvironment)
      systemQuery.removeEventListener('change', syncFromEnvironment)
    }
  }, [])

  useEffect(() => {
    const dark = theme === 'dark'
    document.documentElement.classList.toggle('theme-dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#080d1f' : '#f0edfe')
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      /* storage blocked */
    }
  }

  const dark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle inline-flex size-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${className}`}
      aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
      title={`Switch to ${dark ? 'light' : 'dark'} mode`}
      aria-pressed={dark}
    >
      {dark ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
          <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}

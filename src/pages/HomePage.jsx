import { useCallback, useLayoutEffect, useRef, useState } from 'react'

import OpeningAnimation from '../components/OpeningAnimation'

import Header from '../components/Header'
import Hero from '../components/Hero'
import Definition from '../components/Definition'
import Services from '../components/Services'
import Results from '../components/Results'
import GetCurious from '../components/GetCurious'
import LogoDivider from '../components/brand/LogoDivider'
import FAQ from '../components/FAQ'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { routeMeta } from '../data/routeMeta'
import { homeFaq } from '../data/faqs'
import { services } from '../data/services'
import { graph, organizationSchema, websiteSchema, serviceSchema, faqSchema } from '../utils/structuredData'

const OPENING_KEY = 'openingAnimationShown'
const TITLE_MS = 4050 // the headline's period lands at ~4.1s; the axis starts as it settles
// When the opening hands "Aligning" over already in place, the title skips
// that word's entrance and runs this much sooner. Matches --title-shift in
// index.css (.homepage-aligning-born).
const TITLE_SHIFT_MS = 700

const media = (query) => {
  try {
    return window.matchMedia(query).matches
  } catch {
    return false
  }
}

const openingAlreadyShown = () => {
  try {
    return Boolean(sessionStorage.getItem(OPENING_KEY))
  } catch {
    return true // storage blocked: never trap the visitor behind the opening
  }
}

// index.html covers the prerendered page before first paint when an intro
// is about to play; this lifts the cover once the intro owns the screen.
const releaseCover = () => document.documentElement.classList.remove('intro-pending')

export default function HomePage() {
  // The homepage entrance, as classes on .site-shell (rules in index.css):
  //   'opening'  first visit this session: the logo's bodies orbit, align and
  //              fly into the header logo (OpeningAnimation) over a blank page.
  //   'title'    only the headline (and the header logo) on screen while the
  //              headline's words fly in. Every screen size.
  //   'align'    the headline has settled; the syzygy axis draws out beneath
  //              it and the rest of the page unfolds from that line.
  // null: no intro (server render, reduced motion).
  const [introPhase, setIntroPhase] = useState(null)
  // The opening gave birth to "Aligning" and handed it to the headline.
  const [aligningBorn, setAligningBorn] = useState(false)
  const timer = useRef(0)

  const startTitle = useCallback((born = false) => {
    if (media('(prefers-reduced-motion: reduce)')) {
      setIntroPhase(null)
      return
    }
    setIntroPhase('title')
    timer.current = window.setTimeout(() => setIntroPhase('align'), TITLE_MS - (born ? TITLE_SHIFT_MS : 0))
  }, [])

  const handleOpeningComplete = useCallback((born) => {
    setAligningBorn(Boolean(born))
    try {
      sessionStorage.setItem(OPENING_KEY, 'true')
    } catch {
      /* storage blocked */
    }
    startTitle(Boolean(born))
  }, [startTitle])

  useLayoutEffect(() => {
    if (media('(prefers-reduced-motion: reduce)')) {
      releaseCover()
      return undefined
    }
    if (openingAlreadyShown()) {
      startTitle()
      releaseCover()
    } else {
      setIntroPhase('opening') // OpeningAnimation releases the cover on its first frame
    }
    return () => {
      window.clearTimeout(timer.current)
      releaseCover()
    }
  }, [startTitle])

  const structuredData = graph(
    organizationSchema,
    websiteSchema,
    ...services.map(serviceSchema),
    faqSchema(homeFaq),
  )

  return (
    <div className="gradient min-h-screen text-slate-800 selection:bg-violet-200 selection:text-slate-900">
      <SEO {...routeMeta['/']} structuredData={structuredData} />
      {introPhase === 'opening' && <OpeningAnimation onStart={releaseCover} onComplete={handleOpeningComplete} />}
      <div
        className={`site-shell isolate${introPhase ? ` homepage-intro homepage-intro-${introPhase}` : ''}${
          aligningBorn ? ' homepage-aligning-born' : ''
        }`}
      >
        <Header />
        <main>
          <Hero />
          <Definition />
          <Services />
          <LogoDivider />
          <Results />
          <LogoDivider />
          <GetCurious />
          <LogoDivider className="mt-16" />
          <FAQ items={homeFaq} />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  )
}

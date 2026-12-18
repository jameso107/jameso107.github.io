import { useCallback, useLayoutEffect, useRef, useState } from 'react'

// The homepage landing transition, kept on its own so HomePage stays a plain
// list of sections. Rules for each phase live in src/styles/landing-intro.css.
//
// Phases (set as classes on .site-shell):
//   'opening'  first visit this session: the logo's bodies orbit, align and
//              fly into the header logo (OpeningAnimation) over a blank page.
//   'title'    only the headline (and the header logo) on screen while the
//              headline's words fly in. Every screen size.
//   'align'    the headline has settled; the syzygy axis draws out beneath
//              it and the rest of the page unfolds from that line.
// null: no intro (server render, reduced motion, or arriving for the contact
// form from a "Start a project" link: /#contact goes straight to the form).

// Arriving for the form: the intro would hide every section below the hero
// while the page should be gliding down to it.
const arrivingForContact = () => window.location.hash === '#contact'

const OPENING_KEY = 'openingAnimationShown'
const TITLE_MS = 4050 // the headline's period lands at ~4.1s; the axis starts as it settles
// When the opening hands "Aligning" over already in place, the title skips
// that word's entrance and runs this much sooner. Matches --title-shift in
// src/styles/landing-intro.css (.homepage-aligning-born).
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
export const releaseCover = () => document.documentElement.classList.remove('intro-pending')

export default function useHomepageIntro() {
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
    if (media('(prefers-reduced-motion: reduce)') || arrivingForContact()) {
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

  const shellClass = `site-shell isolate${introPhase ? ` homepage-intro homepage-intro-${introPhase}` : ''}${
    aligningBorn ? ' homepage-aligning-born' : ''
  }`

  return { introPhase, shellClass, handleOpeningComplete }
}

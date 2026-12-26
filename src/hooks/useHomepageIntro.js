import { useCallback, useLayoutEffect, useRef, useState } from 'react'

// The homepage landing transition, kept on its own so HomePage stays a plain
// list of sections. Rules for each phase live in src/styles/landing-intro.css.
//
// It plays once a browser session, and only when the session's first page
// is the homepage. index.html decides that before first paint (it also
// skips "Start a project" arrivals at /#contact and reduced motion) and sets
// window.__syzIntro; this page load claims it once, so going back to the
// homepage later (client-side navigation, a reload, or arriving from another
// page) shows the hero already finished (html.hero-settled).
//
// Phases (set as classes on .site-shell):
//   'opening'  the logo's bodies orbit, align and fly into the header logo
//              (OpeningAnimation) over a blank page.
//   'title'    only the headline (and the header logo) on screen while the
//              headline's words fly in. Every screen size.
//   'align'    the headline has settled; the syzygy axis draws out beneath
//              it and the rest of the page unfolds from that line.
// null: no intro (server render, or any visit but the session's landing).

const TITLE_MS = 4050 // the headline's period lands at ~4.1s; the axis starts as it settles
const ALIGN_MS = 2000 // the axis and unfold animations in landing-intro.css finish by then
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

// True for the one mount, per page load, that gets to play the intro.
let introClaimed = false
const claimIntro = () => {
  if (introClaimed) return false
  introClaimed = true
  return window.__syzIntro === true && !media('(prefers-reduced-motion: reduce)')
}

const settleHero = (settled) => document.documentElement.classList.toggle('hero-settled', settled)

// index.html covers the prerendered page before first paint when an intro
// is about to play; this lifts the cover once the intro owns the screen.
export const releaseCover = () => document.documentElement.classList.remove('intro-pending')

export default function useHomepageIntro() {
  const [introPhase, setIntroPhase] = useState(null)
  // The opening gave birth to "Aligning" and handed it to the headline.
  const [aligningBorn, setAligningBorn] = useState(false)
  const timer = useRef(0)
  // Kept on a ref so React's development double-mount reuses the decision.
  const plays = useRef(null)

  const startTitle = useCallback((born = false) => {
    setIntroPhase('title')
    timer.current = window.setTimeout(() => {
      setIntroPhase('align')
      timer.current = window.setTimeout(() => {
        // Done: drop the intro classes, leaving the hero in its finished state.
        settleHero(true)
        setIntroPhase(null)
        setAligningBorn(false)
      }, ALIGN_MS)
    }, TITLE_MS - (born ? TITLE_SHIFT_MS : 0))
  }, [])

  const handleOpeningComplete = useCallback((born) => {
    setAligningBorn(Boolean(born))
    startTitle(Boolean(born))
  }, [startTitle])

  useLayoutEffect(() => {
    if (plays.current === null) plays.current = claimIntro()
    if (!plays.current) {
      settleHero(true)
      releaseCover()
      return undefined
    }
    settleHero(false)
    setIntroPhase('opening') // OpeningAnimation releases the cover on its first frame
    return () => {
      window.clearTimeout(timer.current)
      releaseCover()
      // Leaving mid-intro: the next visit to the homepage shows it finished.
      settleHero(true)
    }
  }, [])

  const shellClass = `site-shell isolate${introPhase ? ` homepage-intro homepage-intro-${introPhase}` : ''}${
    aligningBorn ? ' homepage-aligning-born' : ''
  }`

  return { introPhase, shellClass, handleOpeningComplete }
}

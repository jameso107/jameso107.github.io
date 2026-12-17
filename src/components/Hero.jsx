import { useRef, useState } from 'react'
import StarBorder from './StarBorder'
import CertificationBadge from './CertificationBadge'
import { START_PROJECT_HREF } from '../data/routeMeta'
import HeroOrbits from './hero/HeroOrbits'

// The landing screen: the headline inside the constellation. The three logo
// bodies orbit on tracks traced around the copy and line up beside the
// headline on load and whenever a key word is hovered (HeroOrbits.jsx), over
// soft light walking the brand colour cycle. AI and people wear their
// bodies' colours (violet, sky); "your business" cycles through the palette.
//
// The `data-intro-*` hooks are for the homepage opening animation, which
// raises the copy step by step as it fades (see the intro rules in index.css).
export default function Hero() {
  const sectionRef = useRef(null)
  const [focusWord, setFocusWord] = useState(null)

  const word = (key) => ({
    'data-hero-word': key,
    onMouseEnter: () => setFocusWord(key),
    onMouseLeave: () => setFocusWord(null),
  })

  return (
    <section ref={sectionRef} className="relative flex min-h-screen flex-col justify-center overflow-x-clip pt-36 pb-32 md:pt-44 md:pb-40 isolate">
      <HeroOrbits sectionRef={sectionRef} focusWord={focusWord} />

      {/* The copy column leaves a band of empty space on each side (wider
          on wider screens) for the orbit tracks to run through. */}
      <div className="mx-auto w-full" style={{ maxWidth: 'min(60rem, calc(100vw - clamp(5rem, 30vw - 4rem, 22rem)))' }}>
        <div className="space-y-8 text-center animate-reveal">
          <h1
            data-intro-reveal
            style={{ '--intro-step': 0 }}
            className="mx-auto max-w-5xl text-4xl font-extrabold leading-[1.08] tracking-tight text-syz-ink sm:text-5xl lg:text-6xl xl:text-7xl"
          >
            Aligning{' '}
            <span {...word('ai')} className="text-syz-violet-500">AI</span>,{' '}
            <span {...word('people')} className="text-syz-sky">people</span>, and{' '}
            <span {...word('business')} className="relative inline-block whitespace-nowrap">
              <span className="brand-text relative z-10">your business</span>
              <span className="brand-fill absolute inset-x-0 bottom-[0.02em] h-[0.12em] rounded-full opacity-70" />
            </span>
            .
          </h1>

          <p
            data-intro-reveal
            style={{ '--intro-step': 1 }}
            className="mx-auto max-w-2xl text-base leading-relaxed text-syz-muted md:text-lg"
          >
            SYZYGY helps small and mid-sized businesses find, prototype, and implement the highest-return
            opportunities. We’re all-in on AI, all-in on you.
          </p>

          <div data-intro-reveal style={{ '--intro-step': 2 }} className="flex flex-wrap items-center justify-center gap-4">
            <StarBorder
              as="a"
              href={START_PROJECT_HREF}
              color="#4c1d95"
              speed="5s"
              thickness={2}
              className="bg-gradient-to-b from-violet-500 to-[#2e1065] hover:scale-105 transition-[transform,box-shadow] duration-300 shadow-[0_16px_30px_-10px_rgba(46,16,101,0.75)] hover:shadow-[0_22px_38px_-12px_rgba(46,16,101,0.85)]"
              innerClassName="bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold py-4 px-7 text-base"
            >
              Start a project
            </StarBorder>
            <a
              href="#results"
              className="group inline-flex items-center gap-2 rounded-[20px] px-6 py-4 text-base font-semibold text-syz-ink transition-colors duration-300 hover:text-syz-purple-600"
            >
              See our work
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true">
                <path d="M12 5v14M5 12l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          <div data-intro-reveal style={{ '--intro-step': 3 }} className="flex flex-col items-center justify-center gap-4 pt-4 sm:flex-row sm:flex-wrap">
            <CertificationBadge program="Claude Startup Program" />
            <CertificationBadge program="Claude Cybersecurity Program" />
          </div>
        </div>
      </div>
    </section>
  )
}

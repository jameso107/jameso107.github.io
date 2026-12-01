import { useRef, useState } from 'react'
import StarBorder from './StarBorder'
import CertificationBadge from './CertificationBadge'
import { START_PROJECT_HREF } from '../data/routeMeta'
import HeroOrbits from './hero/HeroOrbits'

// The `data-intro-*` hooks are for the homepage opening animation, which
// reveals the copy step by step as it fades away (see the intro rules in
// index.css). `data-hero-word` marks the three aligned terms: hovering one
// lines the orbiting bodies up (HeroOrbits.jsx).
export default function Hero() {
  const sectionRef = useRef(null)
  const [focusWord, setFocusWord] = useState(null)

  const word = (key) => ({
    'data-hero-word': key,
    onMouseEnter: () => setFocusWord(key),
    onMouseLeave: () => setFocusWord(null),
  })

  return (
    <section ref={sectionRef} className="relative min-h-screen flex flex-col justify-center pt-36 md:pt-44 pb-36 md:pb-44 overflow-x-clip isolate">
      <HeroOrbits sectionRef={sectionRef} focusWord={focusWord} />

      {/* The copy column leaves a band of empty space on each side (wider
          on wider screens) for the orbit tracks to run through. */}
      <div className="mx-auto w-full" style={{ maxWidth: 'min(60rem, calc(100vw - clamp(5rem, 30vw - 4rem, 22rem)))' }}>
        <div className="space-y-8 animate-reveal text-center">
          <div data-intro-reveal style={{ '--intro-step': 0 }} className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-gradient-to-r from-white to-white/60 backdrop-blur-sm px-6 py-3 text-sm md:text-base text-slate-600 shadow-sm">
            <span className="relative flex size-3 md:size-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-syz-sky opacity-75"></span>
              <span className="relative inline-flex size-3 md:size-4 rounded-full bg-syz-sky"></span>
            </span>
            Now booking new clients
          </div>

          {/* Solid design-system colours (no shine sweep, which washed the
              letters out on the light background): AI syz-violet-500, people
              syz-sky, and "your business" over the violet→sky underline. */}
          <h1 data-intro-reveal style={{ '--intro-step': 1 }} className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-[1.1] max-w-5xl mx-auto">
            Aligning{' '}
            <span {...word('ai')} className="text-syz-violet-500">AI</span>,{' '}
            <span {...word('people')} className="text-syz-sky">people</span>, and{' '}
            <span {...word('business')} className="relative inline-block whitespace-nowrap">
              <span className="relative z-10">your business</span>
              <span className="hero-underline absolute inset-x-0 bottom-[0.04em] h-[0.16em] rounded-full bg-gradient-to-r from-syz-violet-500 to-syz-sky opacity-80" />
            </span>
            .
          </h1>

          <p data-intro-reveal style={{ '--intro-step': 2 }} className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            SYZYGY helps small and mid-sized businesses find, prototype, and implement the highest-return
            opportunities. We’re all-in on AI, all-in on you.
          </p>

          <div data-intro-reveal style={{ '--intro-step': 3 }} className="flex flex-wrap items-center justify-center gap-4">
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
          </div>

          <div data-intro-reveal style={{ '--intro-step': 4 }} className="pt-4 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-4">
            <CertificationBadge program="Claude Startup Program" />
            <CertificationBadge program="Claude Cybersecurity Program" />
          </div>
        </div>
      </div>

    </section>
  )
}

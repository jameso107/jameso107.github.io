import { useRef } from 'react'
import StarBorder from './StarBorder'
import CertificationBadge from './CertificationBadge'
import { START_PROJECT_HREF } from '../data/routeMeta'

export default function Hero() {
  const sectionRef = useRef(null)
  const workLinkRef = useRef(null)

  const handleWorkMove = (event) => {
    const rect = workLinkRef.current?.getBoundingClientRect()
    if (!rect) return
    workLinkRef.current.style.setProperty('--work-x', `${event.clientX - rect.left}px`)
    workLinkRef.current.style.setProperty('--work-y', `${event.clientY - rect.top}px`)
  }

  const handleWorkLeave = () => {
    workLinkRef.current?.style.setProperty('--work-x', '50%')
    workLinkRef.current?.style.setProperty('--work-y', '50%')
  }

  const handleWorkClick = (event) => {
    event.preventDefault()
    document.getElementById('results')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }

  return (
    <section ref={sectionRef} className="relative flex min-h-screen min-h-svh flex-col justify-center overflow-x-clip pt-36 pb-32 md:pt-44 md:pb-40 isolate">
      <div className="mx-auto w-full" style={{ maxWidth: 'min(60rem, calc(100vw - clamp(3rem, 30vw - 4rem, 22rem)))' }}>
        <div className="hero-story-stack text-center">
          <h1
            data-intro-reveal
            style={{ '--intro-step': 0 }}
            className="hero-story-title mx-auto max-w-5xl overflow-visible pb-[0.28em] pt-[0.12em] text-4xl font-extrabold leading-[1.18] tracking-tight text-syz-ink sm:text-5xl lg:text-6xl xl:text-7xl"
          >
            {/* Each word is kept on one line with the punctuation that follows it
                (whitespace-nowrap groups), so narrow screens never start a line
                with ", and" or leave the period on a line of its own. */}
            <span className="hero-story-phrase hero-story-aligning">Aligning</span>{' '}
            <span className="whitespace-nowrap">
              <span className="hero-story-phrase hero-story-ai text-syz-violet-500">AI</span>
              <span className="hero-story-connector hero-story-connector-ai">,</span>
            </span>{' '}
            <span className="whitespace-nowrap">
              <span className="hero-story-phrase hero-story-people text-syz-sky">people</span>
              <span className="hero-story-connector hero-story-connector-and">, and</span>
            </span>{' '}
            <span className="whitespace-nowrap">
              <span className="hero-story-phrase hero-story-business headline-business">your business</span>
              <span className="hero-story-period" aria-hidden="true">.</span>
            </span>
          </h1>

          <p
            data-intro-reveal
            style={{ '--intro-step': 1 }}
            className="landing-reveal landing-reveal-copy mx-auto max-w-xl text-sm leading-relaxed text-syz-muted sm:text-base md:text-base"
          >
            <span className="hero-description-lead">SYZYGY helps small and mid-sized businesses</span>{' '}
            <span className="hero-description-action">find, prototype, and implement</span>{' '}
            the highest-return opportunities. We’re all-in on AI, all-in on{' '}
            <span className="hero-you">
              you
            </span>
            .
          </p>

          <div data-intro-reveal style={{ '--intro-step': 2 }} className="landing-reveal landing-reveal-actions flex flex-wrap items-center justify-center gap-4">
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
              ref={workLinkRef}
              href="#results"
              onClick={handleWorkClick}
              onMouseMove={handleWorkMove}
              onMouseLeave={handleWorkLeave}
              className="work-pill group relative isolate inline-flex items-center gap-2 overflow-hidden rounded-full border border-syz-violet/20 px-6 py-4 text-base font-semibold text-syz-ink transition-[transform,border-color,box-shadow,color] duration-300 hover:-translate-y-0.5 hover:border-syz-violet/50 hover:text-syz-purple-600"
            >
              See our work
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true">
                <path d="M12 5v14M5 12l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          <div data-intro-reveal style={{ '--intro-step': 3 }} className="landing-reveal landing-reveal-badges flex flex-col items-center justify-center gap-4 pt-4 sm:flex-row sm:flex-wrap">
            <CertificationBadge program="Claude Startup Program" />
            <CertificationBadge program="Claude Cybersecurity Program" />
          </div>
        </div>
      </div>
    </section>
  )
}

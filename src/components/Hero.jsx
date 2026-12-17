import StarBorder from './StarBorder'
import CertificationBadge from './CertificationBadge'
import BrandAurora from './BrandAurora'
import { START_PROJECT_HREF } from '../data/routeMeta'

// One idea: the headline. Soft brand-colour light drifts behind it and the
// three key words walk the colour cycle, each at a different point, so the
// colour is always moving but never busy.
//
// The `data-intro-*` hooks are for the homepage opening animation, which
// raises the copy step by step as it fades (see the intro rules in index.css).
export default function Hero() {
  return (
    <section className="relative flex min-h-[92vh] flex-col justify-center overflow-x-clip pt-36 pb-24 md:pt-44 isolate">
      <div className="absolute inset-0 -z-10">
        <BrandAurora preset="hero" />
      </div>

      <div className="mx-auto w-full max-w-5xl px-6 text-center animate-reveal">
        <h1
          data-intro-reveal
          style={{ '--intro-step': 0 }}
          className="text-5xl font-extrabold leading-[1.05] tracking-tight text-syz-ink sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
        >
          Aligning <span className="brand-text">AI</span>,{' '}
          <span className="brand-text" style={{ animationDelay: '-3.3s' }}>people</span>,
          <br className="hidden sm:block" /> and{' '}
          <span className="brand-text whitespace-nowrap" style={{ animationDelay: '-6.6s' }}>your business</span>.
        </h1>

        <p
          data-intro-reveal
          style={{ '--intro-step': 1 }}
          className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-syz-muted md:text-xl"
        >
          SYZYGY helps small and mid-sized businesses find, prototype, and implement the highest-return
          opportunities. We’re all-in on AI, all-in on you.
        </p>

        <div
          data-intro-reveal
          style={{ '--intro-step': 2 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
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

        <div
          data-intro-reveal
          style={{ '--intro-step': 3 }}
          className="mt-16 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap"
        >
          <CertificationBadge program="Claude Startup Program" />
          <CertificationBadge program="Claude Cybersecurity Program" />
        </div>
      </div>
    </section>
  )
}

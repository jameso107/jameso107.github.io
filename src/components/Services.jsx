import { Link } from 'react-router-dom'
import { serviceUrl } from '../data/services'
import useInView from '../hooks/useInView'
import LogoMark from './brand/LogoMark'

// "How we work", drawn with the logo: four steps on one line, and each
// step's icon is the mark assembling. One body, then two, then all three
// apart, then the finished SYZYGY mark, which pulls together as the section
// scrolls in. Start small, build until everything is aligned.
const STEPS = [
  { id: 'training', verb: 'Learn', title: 'AI Training', lit: 1, spread: true },
  { id: 'audit', verb: 'Find', title: 'AI Audit', lit: 2, spread: true },
  { id: 'custom-tools', verb: 'Build', title: 'Custom Tools', lit: 3, spread: true },
  { id: 'partnership', verb: 'Grow', title: 'Ongoing Partnership', lit: 3, spread: false },
]

export default function Services() {
  const ref = useInView()

  return (
    <section id="services" ref={ref} className="relative overflow-x-clip py-28 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="rise text-center text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
          Start small. <span className="brand-text">Build what pays off.</span>
        </h2>

        <div className="relative mt-16 md:mt-20">
          {/* The line the steps sit on */}
          <div
            className="steps-line brand-fill absolute left-[3.45rem] top-8 bottom-8 w-[2px] rounded-full opacity-60 md:left-[12.5%] md:right-[12.5%] md:bottom-auto md:h-[2px] md:w-auto"
            aria-hidden="true"
          />
          <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.id} className="rise relative flex items-center gap-5 md:flex-col md:gap-0 md:text-center" style={{ '--i': i + 2 }}>
                <Link
                  to={serviceUrl(s.id)}
                  className="group relative z-10 flex h-16 w-28 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/80 shadow-lg shadow-syz-violet/10 backdrop-blur-sm transition-transform duration-300 hover:scale-110"
                  aria-label={s.title}
                >
                  <LogoMark size={20} lit={s.lit} spread={s.spread} glow={!s.spread} />
                </Link>
                <div className="md:mt-6">
                  <div className="text-2xl font-extrabold tracking-tight text-syz-ink md:text-3xl">{s.verb}</div>
                  <Link
                    to={serviceUrl(s.id)}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
                  >
                    {s.title} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="rise mt-16 text-center" style={{ '--i': 7 }}>
          <Link
            to="/services/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-6 py-3 font-semibold text-syz-ink transition-colors duration-300 hover:border-syz-violet-500 hover:text-syz-purple-600"
          >
            See all services <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { serviceUrl } from '../data/services'
import useInView from '../hooks/useInView'

// "How we work": four steps on one line, read left to right (top to bottom
// on a phone). The line draws across as the section arrives and each step
// lands on it in turn, its node a different stop on the brand colour cycle.
const STEPS = [
  { id: 'training', verb: 'Learn', title: 'AI Training', line: 'Your team learns AI on its own work.', dot: 'from-syz-violet-500 to-syz-purple-600' },
  { id: 'audit', verb: 'Find', title: 'AI Audit', line: 'We map how work moves and where AI fits.', dot: 'from-syz-purple-600 to-syz-blue' },
  { id: 'custom-tools', verb: 'Build', title: 'Custom Tools', line: 'We build the tools that pay off.', dot: 'from-syz-blue to-syz-sky' },
  { id: 'partnership', verb: 'Grow', title: 'Ongoing Partnership', line: 'We stay on as your AI advisor.', dot: 'from-syz-sky to-syz-cyan' },
]

export default function Services() {
  const ref = useInView()

  return (
    <section id="services" ref={ref} className="relative overflow-x-clip py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="rise text-4xl font-extrabold tracking-tight text-syz-ink md:text-5xl">
            Start small. <span className="brand-text">Build what pays off.</span>
          </h2>
          <p className="rise mt-5 text-lg leading-relaxed text-syz-muted" style={{ '--i': 1 }}>
            Most teams start with training, an audit, or both. From there we build and stay on as a partner.
          </p>
        </div>

        <div className="relative mt-16 md:mt-20">
          {/* The line the steps sit on */}
          <div
            className="steps-line brand-fill absolute left-6 top-6 bottom-6 w-[3px] rounded-full md:left-[12.5%] md:right-[12.5%] md:bottom-auto md:h-[3px] md:w-auto"
            aria-hidden="true"
          />
          <ol className="relative grid gap-12 md:grid-cols-4 md:gap-8">
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              className="rise relative flex gap-6 md:flex-col md:items-center md:gap-0 md:text-center"
              style={{ '--i': i + 3 }}
            >
              <span
                className={`relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-lg ${s.dot}`}
              >
                {i + 1}
              </span>
              <div className="md:mt-6">
                <div className="text-sm font-semibold text-syz-purple-600">{s.verb}</div>
                <h3 className="mt-1 text-xl font-bold text-syz-ink">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-syz-muted md:mx-auto md:max-w-[15rem]">{s.line}</p>
                <Link
                  to={serviceUrl(s.id)}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-syz-purple-600 transition-colors hover:text-syz-violet-500"
                >
                  Learn more <span aria-hidden="true">→</span>
                </Link>
              </div>
            </li>
          ))}
          </ol>
        </div>

        <div className="rise mt-16 text-center" style={{ '--i': 8 }}>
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

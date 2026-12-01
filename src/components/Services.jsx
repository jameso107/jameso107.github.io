import { Link } from 'react-router-dom'
import SpotlightCard from './SpotlightCard'
import { services, serviceUrl } from '../data/services'

const stacks = ['OpenAI', 'Gemini', 'Claude', 'Vercel', 'n8n']

// The carousel track is one "lap" of cards shown twice (see the
// .services-marquee rules in index.css). A lap repeats the services enough
// times to stay wider than very wide screens, so the strip never shows a gap.
const LAP_REPEATS = 2
const lap = Array.from({ length: LAP_REPEATS }, () => services).flat()
const track = [...lap, ...lap]

function ServiceCard({ service, copy }) {
  return (
    <SpotlightCard
      spotlightColor="rgba(167, 139, 250, 0.18)"
      className="group mr-6 w-[300px] sm:w-[360px] shrink-0 rounded-3xl bg-gradient-to-br from-white to-white/60 backdrop-blur-sm p-6 border border-slate-200 hover:border-slate-300 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl flex flex-col text-left"
    >
      {/* Gradient glow */}
      <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500`}></div>

      <div className="relative z-10 flex flex-col flex-1">
        <div className="text-xs text-syz-muted-2 font-mono uppercase tracking-[0.08em] mb-3">{service.type}</div>
        <h3 className={`text-xl font-bold bg-gradient-to-r ${service.gradient} bg-clip-text text-transparent mb-3`}>
          {service.title}
        </h3>
        <p className="text-sm text-syz-muted leading-relaxed flex-1">{service.description}</p>
        {service.length && (
          <div className="mt-4 text-xs text-syz-muted-2">{service.length}</div>
        )}
        <Link
          to={serviceUrl(service.id)}
          tabIndex={copy ? -1 : undefined}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-syz-purple-600 hover:text-syz-violet-500 transition-colors duration-300"
        >
          Service details
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </SpotlightCard>
  )
}

export default function Services() {
  return (
    <section id="services" className="py-32 relative overflow-x-clip">
      {/* Background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-0 h-96 w-96 rounded-full blur-3xl bg-syz-violet/15"></div>
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full blur-3xl bg-syz-sky/10"></div>
      </div>

      <div className="mx-auto max-w-3xl px-6 text-center animate-reveal">
        <h2 className="text-4xl md:text-5xl font-extrabold text-syz-ink mb-6">
          What we do
        </h2>
        <p className="text-lg text-syz-muted leading-relaxed mb-8">
          Most teams start with hands-on training, an audit of how the business runs, or both. From there we build the tools that pay off and stay on as a partner if you want us.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-syz-muted-2 mr-1">Typical stacks:</span>
          {stacks.map((stack) => (
            <span
              key={stack}
              className="px-3 py-1.5 rounded-lg bg-white/70 border border-slate-200 text-xs text-syz-muted"
            >
              {stack}
            </span>
          ))}
          <span className="px-3 py-1.5 rounded-lg bg-white/70 border border-slate-200 text-xs text-syz-muted">
            and more
          </span>
        </div>
      </div>

      {/* Cards drift slowly to the right; hover or focus pauses them. Only
          the first copy of each service is exposed to screen readers and the
          keyboard. */}
      <div className="services-marquee mt-14 py-6 animate-reveal" style={{ animationDelay: '0.15s' }}>
        <ul className="services-marquee-track items-stretch" aria-label="Our services">
          {track.map((service, idx) => {
            const copy = idx >= services.length
            return (
              <li
                key={`${service.id}-${idx}`}
                className="flex"
                aria-hidden={copy || undefined}
                data-marquee-copy={copy || undefined}
              >
                <ServiceCard service={service} copy={copy} />
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-10 text-center">
        <Link
          to="/services/"
          className="inline-flex items-center gap-2 text-syz-purple-600 hover:text-syz-violet-500 font-semibold transition-colors duration-300"
        >
          See all services
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </section>
  )
}

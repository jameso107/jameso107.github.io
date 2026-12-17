import SpotlightCard from './SpotlightCard'
import StarBorder from './StarBorder'
import { services, bundle } from '../data/services'
import { CONTACT_EMAIL } from '../data/routeMeta'
import BrandAurora from './BrandAurora'
import LogoMark from './brand/LogoMark'
import LogoDivider from './brand/LogoDivider'
import useInView from '../hooks/useInView'

const QUOTE_HREF = `mailto:${CONTACT_EMAIL}?subject=Quote%20request`

const primaryServices = services.filter((service) => service.primary)
const otherServices = services.filter((service) => !service.primary)

// Each service's icon is the logo at a stage of assembling, matching the
// homepage's "Start small. Build what pays off." steps: training one body,
// the audit two, builds all three apart, ongoing work the finished mark.
const MARKS = {
  training: { lit: 1, spread: true },
  audit: { lit: 2, spread: true },
  'custom-tools': { lit: 3, spread: true },
  partnership: { lit: 3, spread: false },
  technology: { lit: 3, spread: false },
}

function PlanCard({ plan, idx, className = '' }) {
  return (
    <SpotlightCard
      spotlightColor="rgba(56, 189, 248, 0.18)"
      className={`rise group rounded-3xl bg-gradient-to-br from-white to-white/60 backdrop-blur-sm p-6 md:p-8 border border-slate-200 hover:border-slate-300 flex flex-col transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-syz-violet/10 ${className}`}
      style={{ '--i': idx }}
    >
      {/* Brand-cycle bar that sweeps across the top on hover */}
      <span className="brand-fill absolute inset-x-0 top-0 h-1 origin-left scale-x-0 rounded-t-3xl transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
      {/* Anchor target for /services/#<id> links from articles and the homepage */}
      <span id={plan.id} className="absolute -top-32" aria-hidden="true"></span>

      {/* Gradient glow */}
      <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${plan.gradient} opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500`}></div>

      <div className="relative z-10 flex flex-col flex-1">
        <div className="mb-4 flex items-center gap-3">
          <span className="-ml-3">
            <LogoMark size={18} lit={MARKS[plan.id]?.lit ?? 3} spread={MARKS[plan.id]?.spread ?? false} />
          </span>
          <span className="text-sm font-semibold text-syz-muted-2">{plan.type}</span>
        </div>
        <h2 className={`text-xl md:text-2xl font-bold mb-3 bg-gradient-to-r ${plan.gradient} bg-clip-text text-transparent`}>
          {plan.title}
        </h2>
        <div className="mb-4">
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight">{plan.pricing.headline}</div>
          {plan.pricing.detail && (
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{plan.pricing.detail}</p>
          )}
        </div>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">{plan.description}</p>
        {plan.length && (
          <div className="text-xs text-slate-500 mb-4">
            <span className="text-slate-500">Engagement length:</span> {plan.length}
          </div>
        )}

        <ul className="space-y-2.5 flex-1 mb-6">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-500">
              <span className="mt-1.5 size-1.5 rounded-full bg-gradient-to-r from-slate-400 to-slate-500 flex-shrink-0"></span>
              <span className="leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>

        <a
          href={QUOTE_HREF}
          className="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-300 bg-white text-slate-900 hover:bg-slate-100 border border-slate-200"
        >
          Contact for quote
        </a>
      </div>
    </SpotlightCard>
  )
}

export default function ServicePlans() {
  const primaryRef = useInView({ threshold: 0.15 })
  const bundleRef = useInView({ threshold: 0.3 })
  const otherRef = useInView({ threshold: 0.15 })

  return (
    <section id="services" className="pb-32 relative overflow-x-clip isolate">
      {/* Header light: the brand colour cycle drifting behind the title */}
      <div className="absolute inset-x-0 -top-32 h-[44rem] -z-10">
        <BrandAurora preset="hero" />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center mb-16 pt-16 animate-reveal">
          <LogoMark size={40} assemble glow />
          <h1 className="mt-8 text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto">
            Start small, prove value, <span className="brand-text">then scale.</span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
            Most teams start with hands-on training, an audit, or both. Every engagement is scoped on its own, so you decide what comes next once you have seen the results.
          </p>
        </div>

        <div ref={primaryRef} className="grid md:grid-cols-2 gap-6 mt-16">
          {primaryServices.map((plan, idx) => (
            <PlanCard key={plan.id} plan={plan} idx={idx} />
          ))}
        </div>

        {/* Audit + AI Playbook Training package */}
        {/* A border that walks the brand colour cycle marks the package */}
        <div ref={bundleRef} className="mt-10">
        <div className="rise brand-fill rounded-[1.6rem] p-[2px] shadow-xl shadow-syz-violet/10">
        <SpotlightCard
          spotlightColor="rgba(56, 189, 248, 0.18)"
          className="group rounded-3xl bg-gradient-to-br from-white to-[#f6f4ff] p-6 md:p-8 transition-all duration-500 hover:shadow-2xl"
        >
          <span id={bundle.id} className="absolute -top-32" aria-hidden="true"></span>

          <div className={`absolute -top-4 left-8 px-4 py-1 rounded-full bg-gradient-to-r ${bundle.gradient} text-xs font-semibold text-white shadow-lg`}>
            Most popular
          </div>

          <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${bundle.gradient} opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500`}></div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-12">
            <div className="flex-1">
              <h2 className={`text-xl md:text-2xl font-bold mb-3 bg-gradient-to-r ${bundle.gradient} bg-clip-text text-transparent`}>
                {bundle.title}
              </h2>
              <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl">{bundle.description}</p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center lg:flex-col lg:items-end gap-4 shrink-0">
              <div className="lg:text-right">
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">{bundle.headline}</div>
                <div className="mt-1 text-sm font-semibold text-emerald-600">{bundle.savings}</div>
              </div>
              <StarBorder
                as="a"
                href={QUOTE_HREF}
                color="#38bdf8"
                speed="5s"
                thickness={2}
                className="hover:scale-105 transition-transform duration-300"
                innerClassName={`bg-gradient-to-r ${bundle.gradient} text-white text-sm font-semibold py-2.5 px-5`}
              >
                Contact for quote
              </StarBorder>
            </div>
          </div>
        </SpotlightCard>
        </div>
        </div>

        <LogoDivider label="Also available" className="mt-20 mb-10 !px-0" />
        <div ref={otherRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {otherServices.map((plan, idx) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              idx={idx}
              // An odd card out on the two-column layout takes the full row.
              className={otherServices.length % 2 === 1 && idx === otherServices.length - 1 ? 'md:col-span-2 lg:col-span-1' : ''}
            />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500 max-w-3xl mx-auto">
          Every engagement is quoted individually after an intro call, scaled to the size of your team and the scope of the work.
        </p>
      </div>
    </section>
  )
}

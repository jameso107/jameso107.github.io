// Native disclosures keep every answer in the HTML for crawlers while showing
// only one or more open answers at a visitor's choice.
import useInView from '../hooks/useInView'

export default function FAQ({
  items,
  heading = 'Frequently asked questions',
  intro,
  id = 'faq',
  compact = false,
}) {
  const ref = useInView()
  if (!items || items.length === 0) return null

  return (
    <section id={id} ref={ref} className={`${compact ? 'py-16' : 'py-24'} relative overflow-x-clip`}>
      {!compact && (
        <div className="absolute inset-0 -z-10">
          <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full blur-3xl bg-sky-500/10"></div>
        </div>
      )}
      <div className={`mx-auto ${compact ? 'max-w-3xl px-0' : 'max-w-5xl px-6'}`}>
        <div className={`${compact ? 'mb-8' : 'text-center mb-14'} rise`}>
          <h2 className={`${compact ? 'text-2xl md:text-3xl' : 'text-4xl md:text-5xl'} font-extrabold mb-4`}>
            {heading}
          </h2>
          {intro && <p className="text-lg text-slate-600 max-w-2xl mx-auto">{intro}</p>}
        </div>

        <div className={`grid gap-3 ${compact ? '' : 'mx-auto max-w-3xl'}`}>
          {items.map((item, idx) => (
            <details
              key={item.q}
              className="faq-disclosure group rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-white/60 backdrop-blur-sm rise"
              style={{ '--i': Math.min(idx + 1, 6) }}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 px-5 py-5 text-left text-base font-semibold leading-snug text-slate-900 transition-colors duration-200 marker:hidden md:px-6 md:text-lg">
                <span>{item.q}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="size-5 shrink-0 text-syz-violet-500 transition-transform duration-300 group-open:rotate-45"
                  aria-hidden="true"
                >
                  <path d="M10 4v12M4 10h12" strokeLinecap="round" />
                </svg>
              </summary>
              <div className="border-t border-slate-200 px-5 pb-5 pt-4 md:px-6 md:pb-6">
                <p className="text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import InsightCard from '../components/InsightCard'
import BrandAurora from '../components/BrandAurora'
import LogoMark from '../components/brand/LogoMark'
import LogoDivider from '../components/brand/LogoDivider'
import { routeMeta } from '../data/routeMeta'
import { getAllInsights, getFeatured, getCategories } from '../data/insights'
import { graph, breadcrumbSchema } from '../utils/structuredData'

export default function InsightsPage() {
  const articles = getAllInsights()
  const featured = getFeatured()
  const categories = getCategories()
  // Client-side only; the server always renders the full, unfiltered list.
  const [category, setCategory] = useState(null)

  const rest = articles.filter((article) => article !== featured)
  const visible = category ? articles.filter((article) => article.category === category) : rest

  const structuredData = graph(
    breadcrumbSchema([
      { name: 'Home', url: routeMeta['/'].canonicalUrl },
      { name: 'Insights', url: routeMeta['/insights'].canonicalUrl },
    ]),
  )

  return (
    <div className="gradient min-h-screen text-slate-800 selection:bg-violet-200 selection:text-slate-900">
      <SEO {...routeMeta['/insights']} structuredData={structuredData} />
      <Header />
      <main>
        <section className="pt-32 pb-32 relative overflow-x-clip isolate">
          {/* Header light: the brand colour cycle drifting behind the title */}
          <div className="absolute inset-x-0 top-0 h-[40rem] -z-10">
            <BrandAurora preset="hero" />
          </div>

          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center mb-14 pt-16 animate-reveal">
              <LogoMark size={40} assemble glow />
              <div className="mt-8 text-sm font-semibold text-syz-purple-600">Get curious.</div>
              <h1 className="mt-2 text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">
                <span className="brand-text">Insights</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Practical frameworks for owners and operators of small and mid-sized businesses. Free, and written to be used.
              </p>
            </div>

            {articles.length === 0 ? (
              <div className="text-center py-20 animate-reveal">
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Articles are on their way</h2>
                <p className="text-slate-500 max-w-md mx-auto">
                  We are publishing our first set of guides for owners and operators. Check back soon.
                </p>
              </div>
            ) : (
              <>
                {categories.length > 1 && (
                  <div className="flex flex-wrap justify-center gap-2 mb-12 animate-reveal" role="group" aria-label="Filter by category">
                    <button
                      type="button"
                      onClick={() => setCategory(null)}
                      aria-pressed={category === null}
                      className={`rounded-full border px-4 py-1.5 text-sm transition-all duration-200 ${
                        category === null
                          ? 'brand-fill border-transparent text-white shadow-md shadow-syz-violet/20'
                          : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-violet-700'
                      }`}
                    >
                      All
                    </button>
                    {categories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCategory(item === category ? null : item)}
                        aria-pressed={category === item}
                        className={`rounded-full border px-4 py-1.5 text-sm transition-all duration-200 ${
                          category === item
                            ? 'brand-fill border-transparent text-white shadow-md shadow-syz-violet/20'
                            : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-violet-700'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}

                {!category && featured && (
                  <>
                    <InsightCard article={featured} featured headingLevel="h2" />
                    <LogoDivider className="my-14 !px-0" />
                  </>
                )}

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visible.map((article, idx) => (
                    <InsightCard
                      key={article.slug}
                      article={article}
                      headingLevel="h2"
                      variant={idx}
                      style={{ animationDelay: `${Math.min(idx, 6) * 0.08}s` }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

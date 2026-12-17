import { useLayoutEffect, useState } from 'react'

import Header from '../components/Header'
import Hero from '../components/Hero'
import Definition from '../components/Definition'
import Services from '../components/Services'
import Results from '../components/Results'
import GetCurious from '../components/GetCurious'
import JoinUs from '../components/JoinUs'
import LogoDivider from '../components/brand/LogoDivider'
import FAQ from '../components/FAQ'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { routeMeta } from '../data/routeMeta'
import { homeFaq } from '../data/faqs'
import { services } from '../data/services'
import { graph, organizationSchema, websiteSchema, serviceSchema, faqSchema } from '../utils/structuredData'

export default function HomePage() {
  // 'title': only the headline is visible while it assembles.
  // 'align': the headline has settled; the syzygy axis draws out beneath it and
  //          the rest of the page unfolds from that line (see index.css).
  const [introPhase, setIntroPhase] = useState(null)

  useLayoutEffect(() => {
    const shouldPlay = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)').matches
    if (!shouldPlay) return undefined

    setIntroPhase('title')
    // The period lands at ~4.1s; the axis starts the moment it settles.
    const timer = window.setTimeout(() => setIntroPhase('align'), 4050)
    return () => window.clearTimeout(timer)
  }, [])

  const structuredData = graph(
    organizationSchema,
    websiteSchema,
    ...services.map(serviceSchema),
    faqSchema(homeFaq),
  )

  return (
    <div className="gradient min-h-screen text-slate-800 selection:bg-violet-200 selection:text-slate-900">
      <SEO {...routeMeta['/']} structuredData={structuredData} />
      <div className={`site-shell isolate${introPhase ? ` homepage-intro homepage-intro-${introPhase}` : ''}`}>
        <Header />
        <main>
          <Hero />
          <Definition />
          <Services />
          <LogoDivider />
          <Results />
          <LogoDivider />
          <GetCurious />
          <JoinUs />
          <LogoDivider className="mt-16" />
          <FAQ items={homeFaq} />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  )
}

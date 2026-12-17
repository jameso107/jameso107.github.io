import OpeningAnimation from '../components/OpeningAnimation'
import useHomepageIntro, { releaseCover } from '../hooks/useHomepageIntro'

import Header from '../components/Header'
import Hero from '../components/Hero'
import Definition from '../components/Definition'
import Services from '../components/Services'
import Results from '../components/Results'
import GetCurious from '../components/GetCurious'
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
  // Landing transition (opening → title → align): src/hooks/useHomepageIntro.js
  const { introPhase, shellClass, handleOpeningComplete } = useHomepageIntro()

  const structuredData = graph(
    organizationSchema,
    websiteSchema,
    ...services.map(serviceSchema),
    faqSchema(homeFaq),
  )

  return (
    <div className="gradient min-h-screen text-slate-800 selection:bg-violet-200 selection:text-slate-900">
      <SEO {...routeMeta['/']} structuredData={structuredData} />
      {introPhase === 'opening' && <OpeningAnimation onStart={releaseCover} onComplete={handleOpeningComplete} />}
      <div className={shellClass}>
        <Header />
        <main>
          <Hero />
          <Definition />
          <Services />
          <LogoDivider />
          <Results />
          <LogoDivider />
          <GetCurious />
          <LogoDivider className="mt-16" />
          <FAQ items={homeFaq} />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  )
}

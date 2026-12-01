import Header from '../components/Header'
import ServicePlans from '../components/ServicePlans'
import FAQ from '../components/FAQ'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { routeMeta } from '../data/routeMeta'
import { services } from '../data/services'
import { servicesFaq } from '../data/faqs'
import { graph, breadcrumbSchema, serviceSchema, faqSchema } from '../utils/structuredData'

export default function ServicesPage() {
  const structuredData = graph(
    breadcrumbSchema([
      { name: 'Home', url: routeMeta['/'].canonicalUrl },
      { name: 'Services', url: routeMeta['/services'].canonicalUrl },
    ]),
    ...services.map(serviceSchema),
    faqSchema(servicesFaq),
  )

  return (
    <div className="gradient min-h-screen text-slate-800 selection:bg-violet-200 selection:text-slate-900">
      <SEO {...routeMeta['/services']} structuredData={structuredData} />
      <Header />
      <main className="pt-32">
        <ServicePlans />
        <FAQ items={servicesFaq} intro="Straight answers on how an engagement is scoped and what to expect." />
        <Contact
          heading="Ready to get started with"
          headingHighlight="Syzygy"
          description="No commitment needed, let's talk AI."
          headingGradient="from-violet-600 to-sky-600"
        />
      </main>
      <Footer />
    </div>
  )
}

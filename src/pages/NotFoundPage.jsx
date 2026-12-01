import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { NOT_FOUND_META } from '../data/routeMeta'

// Rendered into dist/404.html, which GitHub Pages serves for any path without
// a file. Unknown client-side routes land here too.
export default function NotFoundPage() {
  return (
    <div className="gradient min-h-screen text-slate-800 selection:bg-violet-200 selection:text-slate-900">
      <SEO {...NOT_FOUND_META} />
      <Header />
      <section className="pt-32 pb-32">
        <div className="mx-auto max-w-3xl px-6 text-center animate-reveal">
          <div className="text-sm font-mono text-slate-500 mb-4">404</div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">Page not found</h1>
          <p className="text-lg text-slate-600 mb-10">
            That page does not exist or has moved. Our articles for owners and operators now live under Insights.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-3 font-semibold text-white hover:from-violet-600 hover:to-purple-700 transition-all duration-300"
            >
              Back to home
            </Link>
            <Link
              to="/insights/"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white/70 px-6 py-3 font-medium text-slate-800 hover:border-slate-300 hover:bg-slate-100 transition-all duration-300"
            >
              Browse insights
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  )
}

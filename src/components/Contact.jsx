import {
  AI_ASSISTANT_PHONE_DISPLAY,
  AI_ASSISTANT_PHONE_TEL_HREF,
  CONTACT_EMAIL,
  PHONE_DISPLAY,
  PHONE_TAGLINE,
  PHONE_TEL_HREF,
} from '../data/routeMeta'
import ProjectForm from './ProjectForm'
import useInView from '../hooks/useInView'

export default function Contact({ 
  heading = "Ready to align your team around",
  headingHighlight = "AI that delivers",
  description = "No commitment needed, let's talk AI.",
  headingGradient = "from-syz-violet-500 to-syz-sky"
}) {
  const ref = useInView()

  return (
    <section id="contact" ref={ref} className="py-32 relative overflow-x-clip">
      {/* Background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-0 h-96 w-96 rounded-full blur-3xl bg-violet-500/20"></div>
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full blur-3xl bg-sky-500/20"></div>
      </div>

      <div className="mx-auto max-w-5xl px-6">
        <div className="rise text-center mb-12">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6">
            {heading} <span className={`bg-gradient-to-r ${headingGradient} bg-clip-text text-transparent`}>{headingHighlight}</span>?
          </h2>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>
        
        <div className="rise mx-auto max-w-3xl" style={{ '--i': 1 }}>
          <ProjectForm />
        </div>

        <p className="rise mt-8 text-center text-slate-600" style={{ '--i': 2 }}>
          <a href={AI_ASSISTANT_PHONE_TEL_HREF} className="font-semibold text-slate-900 underline-offset-4 hover:underline">
            {AI_ASSISTANT_PHONE_DISPLAY}
          </a>
          {' '}&middot; {PHONE_TAGLINE}
        </p>

        <p className="rise mt-3 text-center text-slate-500" style={{ '--i': 2 }}>
          Prefer to talk first? Call{' '}
          <a href={PHONE_TEL_HREF} className="font-semibold text-slate-800 hover:text-syz-purple-600 underline-offset-4 hover:underline transition-colors duration-200">
            {PHONE_DISPLAY}
          </a>{' '}
          or email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-slate-800 hover:text-syz-purple-600 underline-offset-4 hover:underline transition-colors duration-200">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    </section>
  )
}

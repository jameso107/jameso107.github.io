import { Link } from 'react-router-dom'
import BrandAurora from './BrandAurora'
import useInView from '../hooks/useInView'
import LogoMark from './brand/LogoMark'

// "Join us": the mark, one line and one button on a deep band lit by the
// brand colour cycle, the only dark moment on the page. The mark's bodies
// come together as the band scrolls in.
export default function JoinUs() {
  const ref = useInView()

  return (
    <section id="join" ref={ref} className="px-4 py-12 sm:px-6">
      <div className="rise relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-[#1e1b4b] px-8 py-20 text-center isolate md:py-28">
        <BrandAurora preset="band" className="-z-10" />
        <LogoMark size={44} glow />
        <h2 className="mt-8 text-4xl font-extrabold tracking-tight text-white md:text-6xl">Join us.</h2>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-white/80">
          We’re hiring people who love figuring things out.
        </p>
        <Link
          to="/careers/"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-[#1e1b4b] shadow-lg shadow-black/20 transition-transform duration-300 hover:scale-105"
        >
          See open roles <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

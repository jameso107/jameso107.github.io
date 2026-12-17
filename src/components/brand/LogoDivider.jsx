import LogoMark from './LogoMark'
import useInView from '../../hooks/useInView'

// A section break made from the logo: two hairlines and the mark between
// them. As it scrolls into view the bodies come together and the lines draw
// out. An optional label sits under the mark.
export default function LogoDivider({ label, size = 20, className = '' }) {
  const ref = useInView({ threshold: 0.6 })

  return (
    <div ref={ref} className={`mx-auto max-w-5xl px-6 ${className}`}>
      <div className="flex items-center gap-4 sm:gap-6">
        <span className="divider-line h-px flex-1 origin-right bg-gradient-to-r from-transparent via-syz-violet-300 to-syz-violet-500/60" />
        <LogoMark size={size} />
        <span className="divider-line h-px flex-1 origin-left bg-gradient-to-l from-transparent via-syz-sky-400/60 to-syz-sky/60" />
      </div>
      {label && <div className="mt-3 text-center text-sm font-semibold text-syz-muted">{label}</div>}
    </div>
  )
}

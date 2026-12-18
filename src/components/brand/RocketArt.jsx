import { useId } from 'react'

// The SYZYGY rocket, built from the logo: violet hull, white cockpit (the
// white body), sky-cyan engine (the sky body), sky fins. Brand tokens only
// (tailwind.config.js syz-*). Drawn nose-right in a 72x40 box; rotate the
// wrapper to point it elsewhere. Shared by the "Start a project" flight
// (LaunchShip) and the scroll tracker (ScrollRocket), so the two always match.
// Gradient ids come from useId so several rockets can share a page.
export default function RocketArt({ className = 'relative size-full overflow-visible' }) {
  const uid = useId().replace(/:/g, '')
  const hull = `rocket-hull-${uid}`
  const fin = `rocket-fin-${uid}`
  const engine = `rocket-engine-${uid}`
  const cockpit = `rocket-cockpit-${uid}`

  return (
    <svg viewBox="0 0 72 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={hull} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="0.5" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id={fin} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0284c7" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <radialGradient id={engine} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#0ea5e9" />
        </radialGradient>
        <radialGradient id={cockpit} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e2e8f0" />
        </radialGradient>
      </defs>
      {/* Fins */}
      <path d="M22 13 L12 2 L30 11 Z" fill={`url(#${fin})`} />
      <path d="M22 27 L12 38 L30 29 Z" fill={`url(#${fin})`} />
      {/* Hull */}
      <path d="M14 20 C14 11 30 8 46 9 C58 10 68 15 70 20 C68 25 58 30 46 31 C30 32 14 29 14 20 Z" fill={`url(#${hull})`} />
      {/* Engine: the sky body */}
      <circle cx="15" cy="20" r="7" fill={`url(#${engine})`} style={{ filter: 'drop-shadow(0 0 5px rgba(34,211,238,0.9))' }} />
      {/* Cockpit: the white body */}
      <circle cx="48" cy="20" r="6.5" fill={`url(#${cockpit})`} stroke="rgba(148,163,184,0.8)" strokeWidth="1" />
      <circle cx="46" cy="18" r="2" fill="#fff" />
    </svg>
  )
}

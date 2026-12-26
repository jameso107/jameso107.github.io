import { useEffect, useState } from 'react'

// The logo's three bodies as a visual building block. `size` is the violet
// body's diameter in px; the others keep the logo's proportions (white 0.8,
// sky 0.6) and places (0.6 of the violet body either side).
//
//   lit       how many bodies have joined (violet, then sky, then white);
//             the rest show as dashed outlines. Default all three.
//   spread    hold the bodies apart along the axis instead of in the mark.
//   assemble  start spread and pull together just after mount (page headers).
// With neither, the bodies wait apart while their section is off screen and
// come together as it scrolls in (the .will-rise rules in src/styles/scroll-rise.css).
const BODIES = [
  { key: 'white', scale: 0.8, fx: -0.6, sx: -1.9, order: 2, delay: '0.1s' },
  { key: 'violet', scale: 1, fx: 0, sx: 0, order: 0, delay: '0s' },
  { key: 'sky', scale: 0.6, fx: 0.6, sx: 1.9, order: 1, delay: '0.1s' },
]

export default function LogoMark({ size = 24, lit = 3, spread = false, assemble = false, glow = false, className = '' }) {
  const [apart, setApart] = useState(assemble)

  useEffect(() => {
    if (!assemble) return undefined
    const id = setTimeout(() => setApart(false), 250)
    return () => clearTimeout(id)
  }, [assemble])

  return (
    <span
      className={`relative inline-block shrink-0 ${spread || apart ? 'logo-spread' : ''} ${className}`}
      style={{ width: size * 4.6, height: size * 1.3 }}
      aria-hidden="true"
    >
      {glow && (
        <span
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-syz-violet/30 blur-xl"
          style={{ width: size * 2.6, height: size * 1.6 }}
        />
      )}
      {BODIES.map((b) => {
        const d = size * b.scale
        return (
          <span
            key={b.key}
            data-body={b.key}
            className={`logo-orb ${b.order < lit ? `orb-${b.key}` : 'orb-ghost'}`}
            style={{
              width: d,
              height: d,
              '--fx': `${b.fx * size}px`,
              '--sx': `${b.sx * size}px`,
              '--od': b.delay,
            }}
          />
        )
      })}
    </span>
  )
}

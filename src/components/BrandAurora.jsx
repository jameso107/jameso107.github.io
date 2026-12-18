// Soft, drifting light that walks the brand colour cycle (see .brand-aurora
// in src/styles/brand-cycle.css). Each blob starts at a different point in the cycle, so the
// mix of violet, purple, blue, sky and cyan is always changing.
const PRESETS = {
  hero: [
    { x: '28%', y: '38%', s: '34rem', d: '0s', t: '22s', dx: '10%', dy: '6%', o: 0.42 },
    { x: '72%', y: '34%', s: '30rem', d: '-6s', t: '18s', dx: '-8%', dy: '8%', o: 0.36 },
    { x: '52%', y: '70%', s: '28rem', d: '-12s', t: '24s', dx: '6%', dy: '-10%', o: 0.3 },
  ],
  band: [
    { x: '15%', y: '30%', s: '26rem', d: '0s', t: '16s', dx: '12%', dy: '10%', o: 0.75, blur: '70px' },
    { x: '85%', y: '70%', s: '28rem', d: '-7s', t: '20s', dx: '-10%', dy: '-8%', o: 0.7, blur: '70px' },
    { x: '55%', y: '10%', s: '20rem', d: '-13s', t: '14s', dx: '-6%', dy: '12%', o: 0.55, blur: '70px' },
  ],
}

export default function BrandAurora({ preset = 'hero', className = '' }) {
  return (
    <div className={`brand-aurora ${className}`} aria-hidden="true">
      {PRESETS[preset].map((b, i) => (
        <span
          key={i}
          style={{
            '--x': b.x,
            '--y': b.y,
            '--s': b.s,
            '--d': b.d,
            '--t': b.t,
            '--dx': b.dx,
            '--dy': b.dy,
            '--o': b.o,
            '--blur': b.blur,
          }}
        />
      ))}
    </div>
  )
}

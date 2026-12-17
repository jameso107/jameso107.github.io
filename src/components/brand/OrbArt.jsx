// Card art made from the logo's bodies. Each article gets its own
// arrangement (picked from its slug, so it never changes), floating gently
// over a soft wash of brand colour; hovering or focusing the card lines the
// three bodies up on an axis, the syzygy.
//
// Positions are percentages of the panel: r = resting, a = aligned.
const LAYOUTS = [
  // triangle
  { white: [30, 66], violet: [52, 34], sky: [72, 62] },
  // rising diagonal
  { white: [26, 72], violet: [50, 50], sky: [74, 28] },
  // eclipse: violet slipping across white
  { white: [44, 46], violet: [54, 52], sky: [80, 30] },
  // loose arc
  { white: [22, 40], violet: [50, 64], sky: [78, 42] },
  // the mark itself, off to one side
  { white: [36, 50], violet: [46, 50], sky: [55, 50] },
]
const ALIGNED = { white: [28, 50], violet: [50, 50], sky: [72, 50] }
const WASHES = [
  ['rgba(139,92,246,0.28)', 'rgba(14,165,233,0.2)'],
  ['rgba(59,130,246,0.24)', 'rgba(147,51,234,0.2)'],
  ['rgba(34,211,238,0.24)', 'rgba(139,92,246,0.24)'],
]
const SIZES = { white: 0.8, violet: 1, sky: 0.6 }

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

// `variant` picks the arrangement directly (a list passes its index so
// neighbours always differ); otherwise it comes from the seed.
export default function OrbArt({ seed = '', variant, size = 56, className = '' }) {
  const h = hash(seed)
  const layout = LAYOUTS[(variant ?? h) % LAYOUTS.length]
  const [w1, w2] = WASHES[(h >>> 3) % WASHES.length]

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(60% 80% at 20% 20%, ${w1}, transparent 70%), radial-gradient(60% 80% at 85% 85%, ${w2}, transparent 70%), rgba(255,255,255,0.55)`,
      }}
      aria-hidden="true"
    >
      <span className="art-axis brand-fill absolute inset-x-[14%] top-1/2 h-[2px] -translate-y-1/2 rounded-full" />
      {['white', 'violet', 'sky'].map((key, i) => {
        const d = size * SIZES[key]
        return (
          <span
            key={key}
            className="art-orb"
            style={{
              width: d,
              height: d,
              '--rx': `${layout[key][0]}%`,
              '--ry': `${layout[key][1]}%`,
              '--ax': `${ALIGNED[key][0]}%`,
              '--ay': `${ALIGNED[key][1]}%`,
              '--fd': `${-i * 1.3 - (h % 5) * 0.4}s`,
            }}
          >
            <span className={`orb-${key}`} />
          </span>
        )
      })}
    </div>
  )
}

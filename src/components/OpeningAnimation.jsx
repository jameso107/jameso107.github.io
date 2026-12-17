import { useEffect, useRef } from 'react'

// The opening, drawn on the same violet-mist light as the hero so nothing
// flips colour: soft particles drift in → the three bodies orbit → they snap
// into a line (AI, people, your business, the order the headline reads) with
// a gentle flash → the aligned row glides down into the exact spots beside
// the headline where the hero's own orbiting bodies start, while the intro's
// light melts into the page. About 2.3s; a click skips ahead to the
// alignment.
//
// Drawn imperatively (a canvas plus three positioned divs) on one rAF loop.
// While it plays, HomePage hides the header logo and text, the hero copy and
// the hero's orbit bodies and tracks (the intro rules in index.css), and the
// callbacks hand over:
//   onStart     the first frame is on screen, so the pre-hydration cover can go
//   onReveal    the hero copy should start rising in
//   onComplete  the bodies sit exactly on the hero's aligned bodies; swap in
//               the real ones and unmount this. The last frame stays up until
//               then, so the handoff never shows a gap.
// If the hero bodies can't be found, the bodies land on the header logo as
// before.
const T = {
  fadeIn: 0.35,
  alignStart: 0.8,
  alignEnd: 1.3,
  flyStart: 1.4,
  flyEnd: 2.3,
  reveal: 1.85,
}

// `hero` is the HeroOrbits body each lands on; `orb` the header Logo orb used
// as a fallback. alignX orders the row AI → people → your business.
const SPEED = 3
const BODIES = [
  {
    key: 'white', hero: 'business', orb: 'white', size: 76, r: 120, phase: 0, period: 3.0 / SPEED, alignX: 78,
    trail: '148,163,184',
    className: 'bg-gradient-to-br from-white to-slate-100 ring-1 ring-slate-300 shadow-[0_0_36px_rgba(100,116,139,0.35)]',
  },
  {
    key: 'sky', hero: 'people', orb: 'sky', size: 60, r: 135, phase: 240, period: 4.0 / SPEED, alignX: 0,
    trail: '14,165,233',
    className: 'bg-gradient-to-br from-sky-400 to-sky-600 shadow-[0_0_36px_rgba(14,165,233,0.6)]',
  },
  {
    key: 'violet', hero: 'ai', orb: 'violet', size: 96, r: 145, phase: 120, period: 3.5 / SPEED, alignX: -84,
    trail: '139,92,246',
    className: 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-[0_0_44px_rgba(139,92,246,0.65)]',
  },
]

// The page's ground and top washes (index.css :root), so the intro's last
// frame is the page itself.
const PAGE_BG = '#f0edfe'

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const prog = (t, a, b) => clamp((t - a) / (b - a))
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOut = (p) => 1 - Math.pow(1 - p, 3)
const lerp = (a, b, p) => a + (b - a) * p

// Particles in the brand colour cycle: violet, purple, blue, sky, cyan.
const PARTICLE_COLORS = ['139,92,246', '147,51,234', '59,130,246', '14,165,233', '34,211,238']
const particleColor = () => PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]

const pinToTop = () => {
  if (!window.scrollY) return
  // Jump, rather than the page's smooth scroll-behavior.
  const html = document.documentElement
  const prev = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'
  window.scrollTo(0, 0)
  html.style.scrollBehavior = prev
}

export default function OpeningAnimation({ onStart, onReveal, onComplete }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const flashRef = useRef(null)
  const bodyRefs = useRef({})

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const flash = flashRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      onStart()
      onComplete()
      return undefined
    }

    let W = 0
    let H = 0
    let scale = 1
    // Particles, about one per 45px square; traits kept by index so a
    // re-layout keeps them where they were.
    let count = 0
    const traits = []
    const traitsAt = (i) =>
      traits[i] ||
      (traits[i] = {
        u: Math.random(),
        v: Math.random(),
        z: Math.random(),
        tw: Math.random() * Math.PI * 2,
        rgb: particleColor(),
      })

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scale = clamp(Math.min(W, H) / 560, 0.55, 1)
      count = Math.round((W * H) / 2000)
    }

    // Where each body lands: the hero's aligned body if it is on screen,
    // otherwise the header logo orb.
    const targets = () => {
      const out = {}
      for (const b of BODIES) {
        const hero = document.querySelector(`[data-intro-orbit-body="${b.hero}"]`)
        const orb = document.querySelector(`[data-intro-logo] [data-orb="${b.orb}"]`)
        const r = hero?.getBoundingClientRect()
        const use = r && r.width > 0 && r.bottom > 0 && r.top < H ? r : orb?.getBoundingClientRect()
        if (!use) return null
        out[b.key] = { x: use.left + use.width / 2, y: use.top + use.height / 2, size: use.width }
      }
      return out
    }

    const dot = (x, y, r, a, rgb) => {
      if (a <= 0.01) return
      ctx.fillStyle = `rgba(${rgb},${a})`
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const glow = (x, y, r, rgb, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(${rgb},${a})`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }

    const drawScene = (t, cover, fadeIn) => {
      ctx.clearRect(0, 0, W, H)
      if (cover <= 0) return
      ctx.globalAlpha = cover
      // The page's own ground and top washes, plus a soft light at the centre
      // where the bodies dance.
      ctx.fillStyle = PAGE_BG
      ctx.fillRect(0, 0, W, H)
      glow(W * 0.1, -H * 0.1, Math.max(W, H) * 0.7, '167,139,250', 0.22)
      glow(W * 0.9, H * 0.1, Math.max(W, H) * 0.55, '14,165,233', 0.12)
      glow(W / 2, H / 2, Math.min(W, H) * 0.55, '167,139,250', 0.18 * fadeIn)
      ctx.globalAlpha = 1

      // Particles drift and twinkle, and fade with the cover.
      for (let i = 0; i < count; i++) {
        const s = traitsAt(i)
        const drift = t * (4 + s.z * 10)
        const a = (0.15 + 0.35 * s.z) * (0.7 + 0.3 * Math.sin(t * (1.5 + s.z * 3) + s.tw)) * fadeIn * cover
        dot(((s.u * W - drift) % W + W) % W, s.v * H, 0.8 + s.z * 1.6, a, s.rgb)
      }
    }

    const orbitPos = (b, t) => {
      const ang = ((b.phase + (t / b.period) * 360) * Math.PI) / 180
      return { x: W / 2 + Math.cos(ang) * b.r * scale, y: H / 2 + Math.sin(ang) * b.r * scale * 0.85 }
    }

    const bodyState = (b, t, tg) => {
      const pAlign = easeInOut(prog(t, T.alignStart, T.alignEnd))
      const o = orbitPos(b, t)
      const aligned = { x: W / 2 + b.alignX * scale, y: H / 2 }
      let x = lerp(o.x, aligned.x, pAlign)
      let y = lerp(o.y, aligned.y, pAlign)
      let size = b.size * scale
      const pf = easeInOut(prog(t, T.flyStart, T.flyEnd))
      const target = tg && tg[b.key]
      if (pf > 0 && target) {
        // A gentle arc from the centre to the landing spot.
        const c = { x: lerp(aligned.x, target.x, 0.5), y: lerp(aligned.y, target.y, 0.5) - H * 0.06 }
        const u = 1 - pf
        x = u * u * aligned.x + 2 * u * pf * c.x + pf * pf * target.x
        y = u * u * aligned.y + 2 * u * pf * c.y + pf * pf * target.y
        size = lerp(size, target.size, pf)
      }
      return { x, y, size }
    }

    const drawTrails = (t, alpha) => {
      if (alpha <= 0) return
      const steps = 14
      for (const b of BODIES) {
        for (let i = steps; i >= 1; i--) {
          const tt = t - i * 0.012
          if (tt < 0) continue
          const p = bodyState(b, tt, null)
          const k = 1 - i / steps
          ctx.fillStyle = `rgba(${b.trail},${0.1 * k * alpha})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, ((b.size * scale) / 2) * (0.35 + 0.55 * k), 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    let raf = 0
    let t0 = 0
    let started = false
    let revealed = false
    let skipped = false

    const frame = (now) => {
      if (!t0) t0 = now
      const t = (now - t0) / 1000
      // Keep the page at the top even if the browser restores a scroll position
      // late (a reload from the logo while scrolled down).
      if (window.scrollY) {
        pinToTop()
        layout()
      }
      const tg = targets()
      const fadeIn = easeOut(prog(t, 0, T.fadeIn))

      drawScene(t, 1 - easeInOut(prog(t, T.flyStart, T.flyEnd)), fadeIn)
      drawTrails(Math.min(t, T.alignEnd), (1 - prog(t, T.alignStart + 0.15, T.alignEnd)) * fadeIn)

      for (const b of BODIES) {
        const s = bodyState(b, t, tg)
        const el = bodyRefs.current[b.key]
        el.style.width = el.style.height = `${s.size}px`
        el.style.transform = `translate(${s.x - s.size / 2}px, ${s.y - s.size / 2}px) scale(${0.3 + 0.7 * fadeIn})`
        el.style.opacity = fadeIn
      }

      const pFlash = prog(t, T.alignEnd - 0.1, T.alignEnd + 0.4)
      flash.style.transform = `translate(${W / 2}px, ${H / 2}px) scale(${0.4 + pFlash * 0.9})`
      flash.style.opacity = pFlash > 0 && pFlash < 1 ? Math.sin(Math.PI * pFlash) * 0.7 : 0

      if (!started) {
        started = true
        onStart()
      }
      if (!revealed && t > T.reveal) {
        revealed = true
        onReveal()
      }
      if (t >= T.flyEnd) {
        onComplete()
        return
      }
      raf = requestAnimationFrame(frame)
    }

    const skip = () => {
      if (skipped) return
      skipped = true
      const now = performance.now()
      if (t0 && (now - t0) / 1000 < T.alignStart) t0 = now - T.alignStart * 1000
    }
    // The intro owns the viewport while it plays.
    const block = (e) => e.preventDefault()

    root.addEventListener('click', skip)
    root.addEventListener('wheel', block, { passive: false })
    root.addEventListener('touchmove', block, { passive: false })
    window.addEventListener('resize', layout)

    pinToTop()
    layout()
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('click', skip)
      root.removeEventListener('wheel', block)
      root.removeEventListener('touchmove', block)
      window.removeEventListener('resize', layout)
    }
  }, [onStart, onReveal, onComplete])

  return (
    <div ref={rootRef} className="fixed inset-0 z-[100] cursor-pointer" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div
        ref={flashRef}
        className="pointer-events-none absolute left-0 top-0 -ml-[300px] -mt-[300px] size-[600px] rounded-full opacity-0"
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,.5), rgba(56,189,248,.2) 35%, transparent 65%)' }}
      />
      {BODIES.map((b) => (
        <div
          key={b.key}
          ref={(el) => {
            bodyRefs.current[b.key] = el
          }}
          className={`absolute left-0 top-0 rounded-full opacity-0 will-change-transform ${b.className}`}
        />
      ))}
    </div>
  )
}

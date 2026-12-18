import { useEffect, useRef } from 'react'

// The opening, drawn on the page's own background so nothing flips colour:
// soft particles drift in → the three bodies orbit → they snap into a line
// (AI, people, your business, the order the headline reads) with a gentle
// flash → out of that flash the headline's first word, "Aligning", is born:
// it grows from the aligned row, glowing in the bodies' colours, as the
// bodies glide up into the header logo, then it settles into its exact place
// in the headline while the intro's light melts into the page. About 2.3s;
// a click skips ahead to the alignment. The rest of the title transition
// then carries on from that word (HomePage.jsx).
//
// Drawn imperatively (a canvas plus three positioned divs) on one rAF loop.
// While it plays, HomePage hides the page (the homepage-intro-opening rules
// in src/styles/landing-intro.css), and the callbacks hand over:
//   onStart     the first frame is on screen, so the pre-paint cover can go
//   onComplete  the bodies sit exactly on the header logo's orbs and the
//               word on the headline's "Aligning"; show the real ones and
//               unmount this. Called with born = true when the word was
//               handed over (false if the headline wasn't found). The last
//               frame stays up until then, so the handoff never shows a gap.
const T = {
  fadeIn: 0.35,
  alignStart: 0.8,
  alignEnd: 1.3,
  flyStart: 1.4,
  flyEnd: 2.3,
  // "Aligning": born in the alignment flash, grows in place, then glides
  // into the headline, landing with the bodies.
  bornStart: 1.2,
  bornGrown: 1.85,
  glideStart: 1.6,
}

const WORD_SELECTOR = '.hero-story-aligning'

// `orb` is the header Logo orb each body lands on. alignX orders the row
// AI → people → your business.
const SPEED = 3
const BODIES = [
  {
    key: 'white', orb: 'white', size: 76, r: 120, phase: 0, period: 3.0 / SPEED, alignX: 78,
    trail: '148,163,184',
    // The shared logo-body style (src/styles/logo-system.css), which the dark theme's
    // from-white override doesn't touch, so it stays white.
    className: 'orb-white',
  },
  {
    key: 'sky', orb: 'sky', size: 60, r: 135, phase: 240, period: 4.0 / SPEED, alignX: 0,
    trail: '14,165,233',
    className: 'bg-gradient-to-br from-sky-400 to-sky-600 shadow-[0_0_36px_rgba(14,165,233,0.6)]',
  },
  {
    key: 'violet', orb: 'violet', size: 96, r: 145, phase: 120, period: 3.5 / SPEED, alignX: -84,
    trail: '139,92,246',
    className: 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-[0_0_44px_rgba(139,92,246,0.65)]',
  },
]

// The page's ground (src/styles/theme.css --page-bg, light or dark theme), so the
// intro's last frame is the page itself.
const pageBackground = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--page-bg').trim() || '#f0edfe'

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const prog = (t, a, b) => clamp((t - a) / (b - a))
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOut = (p) => 1 - Math.pow(1 - p, 3)
const lerp = (a, b, p) => a + (b - a) * p

// Mostly violet particles, with the odd sky one.
const particleColor = () => (Math.random() < 0.3 ? '14,165,233' : '139,92,246')

const pinToTop = () => {
  if (!window.scrollY) return
  // Jump, rather than the page's smooth scroll-behavior.
  const html = document.documentElement
  const prev = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'
  window.scrollTo(0, 0)
  html.style.scrollBehavior = prev
}

export default function OpeningAnimation({ onStart, onComplete }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const flashRef = useRef(null)
  const bodyRefs = useRef({})
  const wordRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const flash = flashRef.current
    const word = wordRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      onStart()
      onComplete(false)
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

    // Where each body lands: its orb in the header logo. With no logo on
    // screen the bodies simply stay aligned while the light fades.
    const targets = () => {
      const out = {}
      for (const b of BODIES) {
        const r = document.querySelector(`[data-intro-logo] [data-orb="${b.orb}"]`)?.getBoundingClientRect()
        if (!r || !r.width) return null
        out[b.key] = { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width }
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
      // Read every frame: the theme can settle just after mount.
      ctx.fillStyle = pageBackground()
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

    // The headline's real word: the clone copies its type exactly, so at the
    // end of the glide the two are pixel for pixel the same.
    const realWord = document.querySelector(WORD_SELECTOR)
    let wordStyle = null
    if (realWord) {
      const cs = getComputedStyle(realWord)
      word.style.fontFamily = cs.fontFamily
      word.style.fontSize = cs.fontSize
      word.style.fontWeight = cs.fontWeight
      word.style.lineHeight = cs.lineHeight
      word.style.fontFeatureSettings = cs.fontFeatureSettings
      const em = parseFloat(cs.fontSize)
      const tracking = parseFloat(cs.letterSpacing) || 0
      wordStyle = { em, tracking }
    }

    const drawWord = (t) => {
      if (!wordStyle) return
      const r = realWord.getBoundingClientRect()
      if (!r.width) return
      const grow = easeOut(prog(t, T.bornStart, T.bornGrown))
      const glide = easeInOut(prog(t, T.glideStart, T.flyEnd))
      // From the centre of the aligned row to the word's place, on a slight arc.
      const fx = r.left + r.width / 2
      const fy = r.top + r.height / 2
      const u = 1 - glide
      const cx = lerp(W / 2, fx, 0.5)
      const cy = lerp(H / 2, fy, 0.5) + H * 0.04
      const x = u * u * (W / 2) + 2 * u * glide * cx + glide * glide * fx
      const y = u * u * (H / 2) + 2 * u * glide * cy + glide * glide * fy
      const scale = lerp(lerp(0.3, 0.9, grow), 1, glide)
      // Letters start squeezed together like the aligned bodies and open out.
      const spacing = lerp(-0.32 * wordStyle.em, wordStyle.tracking, grow)
      const glow = 1 - glide
      word.style.letterSpacing = `${spacing}px`
      word.style.color = getComputedStyle(realWord).color
      word.style.opacity = easeOut(prog(t, T.bornStart, T.bornStart + 0.35))
      word.style.filter = grow < 1 ? `blur(${(1 - grow) * 8}px)` : 'none'
      word.style.textShadow = glow > 0.01
        ? `-10px 0 22px rgba(139,92,246,${0.75 * glow}), 10px 0 22px rgba(56,189,248,${0.6 * glow}), 0 0 34px rgba(167,139,250,${0.45 * glow})`
        : 'none'
      word.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`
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

      drawWord(t)

      const pFlash = prog(t, T.alignEnd - 0.1, T.alignEnd + 0.4)
      flash.style.transform = `translate(${W / 2}px, ${H / 2}px) scale(${0.4 + pFlash * 0.9})`
      flash.style.opacity = pFlash > 0 && pFlash < 1 ? Math.sin(Math.PI * pFlash) * 0.7 : 0

      if (!started) {
        started = true
        onStart()
      }
      if (t >= T.flyEnd) {
        onComplete(Boolean(wordStyle))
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
  }, [onStart, onComplete])

  return (
    <div ref={rootRef} className="fixed inset-0 z-[100] cursor-pointer" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div
        ref={flashRef}
        className="pointer-events-none absolute left-0 top-0 -ml-[300px] -mt-[300px] size-[600px] rounded-full opacity-0"
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,.5), rgba(56,189,248,.2) 35%, transparent 65%)' }}
      />
      <div
        ref={wordRef}
        className="pointer-events-none absolute left-0 top-0 whitespace-nowrap opacity-0 will-change-transform"
      >
        Aligning
      </div>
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

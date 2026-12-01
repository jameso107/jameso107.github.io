import { useEffect, useRef } from 'react'

// Hero orbits. Three tracks (rounded loops) are traced around the hero copy,
// measured from the copy itself, so the bodies travel around the text and
// never across it. The bodies are the logo's: AI (violet), people (sky) and
// your business (white).
//
// The motion tells the headline's story:
//   1. On load the bodies sit spread around their tracks, then glide into a
//      line beside the headline, reading AI → people → your business
//      left to right, with a faint axis through them: the syzygy.
//   2. After a pause they let go and orbit slowly, all one way, at steady
//      speeds.
//   3. Hovering "AI", "people" or "your business" in the headline pulls them
//      back into line and brightens the matching body.
// The loops share out the free space around the copy (the hero keeps a band
// clear on every side for them), so they scale with the screen, and the
// bodies shrink on narrow screens.
// Reduced motion: the bodies rest aligned.

// Outer track first: the outermost body sits furthest left when aligned.
const BODIES = [
  { key: 'ai', frac: 0.92, speed: 16, size: 26, cls: 'bg-gradient-to-br from-syz-violet-500 to-syz-purple-600', glow: 'rgba(139,92,246,', start: 0.62 },
  { key: 'people', frac: 0.64, speed: 13, size: 20, cls: 'bg-gradient-to-br from-syz-sky-400 to-syz-sky-600', glow: 'rgba(14,165,233,', start: 0.18 },
  { key: 'business', frac: 0.36, speed: 10, size: 22, cls: 'bg-gradient-to-br from-white to-slate-100 ring-1 ring-slate-300', glow: 'rgba(100,116,139,', start: 0.4 },
]
const HOLD_MS = 2600 // aligned after load, before the orbit begins
const CONVERGE_DELAY_MS = 500
const OPENING_MS = 2400 // length of the homepage opening animation

// How far an element is currently slid down by reveal animations (its own
// transform and its ancestors' up to the section). Subtracting it measures
// the copy where it will rest, so the tracks and the aligned spot don't move
// when the copy finishes rising in (the opening animation lands on that spot
// while the copy is still rising).
function slideY(el, section) {
  let y = 0
  for (let n = el; n && n !== section; n = n.parentElement) {
    const tf = getComputedStyle(n).transform
    if (tf && tf !== 'none') y += new DOMMatrixReadOnly(tf).m42
  }
  return y
}

// Bounding box of the hero copy at rest, using the text itself for the
// headline (its box is wider than its words) and the children of flex rows.
function copyBounds(section) {
  const s = section.getBoundingClientRect()
  let l = Infinity
  let t = Infinity
  let r = -Infinity
  let b = -Infinity
  let dy = 0
  const add = (rect) => {
    if (!rect.width || !rect.height) return
    l = Math.min(l, rect.left)
    t = Math.min(t, rect.top - dy)
    r = Math.max(r, rect.right)
    b = Math.max(b, rect.bottom - dy)
  }
  section.querySelectorAll('[data-intro-reveal]').forEach((el) => {
    dy = slideY(el, section)
    if (el.tagName === 'H1') {
      const range = document.createRange()
      range.selectNodeContents(el)
      for (const rect of range.getClientRects()) add(rect)
    } else if (getComputedStyle(el).display.includes('flex') && el.children.length) {
      for (const child of el.children) add(child.getBoundingClientRect())
    } else {
      add(el.getBoundingClientRect())
    }
  })
  if (l === Infinity) return null
  return { l: l - s.left, t: t - s.top, r: r - s.left, b: b - s.top }
}

// Left edge (client px) of the headline's text on the line at clientY.
function copyLeftAt(section, clientY) {
  const h1 = section.querySelector('h1')
  if (!h1) return 0
  const range = document.createRange()
  range.selectNodeContents(h1)
  let left = Infinity
  for (const r of range.getClientRects()) {
    if (r.width && clientY >= r.top && clientY <= r.bottom) left = Math.min(left, r.left)
  }
  return left === Infinity ? h1.getBoundingClientRect().left : left
}

export default function HeroOrbits({ sectionRef, focusWord }) {
  const svgRef = useRef(null)
  const trackRefs = useRef([])
  const bodyRefs = useRef([])
  const axisRef = useRef(null)
  const focusRef = useRef(focusWord)
  focusRef.current = focusWord

  useEffect(() => {
    const section = sectionRef.current
    const svg = svgRef.current
    if (!section || !svg) return undefined

    let calm = false
    try {
      calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      /* ignore */
    }

    // Per body: track length, arc position `s`, and the arc position of the
    // track's leftmost point (where it sits when aligned).
    const state = BODIES.map((b) => ({ len: 0, s: 0, home: 0, size: b.size }))
    let ready = false
    let axisY = 0
    let axisX = 0
    // On a first visit the opening animation flies its bodies into these
    // aligned spots, so start (and stay) aligned until it has landed and
    // the hold has run; otherwise glide in from spread-out positions.
    const openingPlays = document.documentElement.classList.contains('intro-pending')
    const convergeDelay = openingPlays ? 0 : CONVERGE_DELAY_MS
    const hold = openingPlays ? OPENING_MS + HOLD_MS : HOLD_MS
    let align = calm || openingPlays ? 1 : 0
    const t0 = performance.now()
    let raf = 0
    let last = 0
    let visible = true

    const layout = () => {
      const box = copyBounds(section)
      const sr = section.getBoundingClientRect()
      svg.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`)
      if (!box) return
      // The bodies line up level with the headline, so the axis points at
      // "Aligning AI, people, and your business."
      const aiWord = section.querySelector('[data-hero-word="ai"]')
      const h1 = aiWord?.getBoundingClientRect()
      const lineY = h1 ? h1.top + h1.height / 2 - slideY(aiWord, section) - sr.top : (box.t + box.b) / 2
      // Free space around the copy: the narrower of the two side bands, and
      // the shorter of the bands above and below.
      const side = Math.max(0, Math.min(box.l, sr.width - box.r) - 6)
      const vroom = Math.max(0, Math.min(box.t, sr.height - box.b) - 6)
      const k = Math.min(1, Math.max(0.5, side / 170))
      BODIES.forEach((body, i) => {
        const el = trackRefs.current[i]
        const size = body.size * k
        state[i].size = size
        const bodyEl = bodyRefs.current[i]
        bodyEl.style.width = `${size}px`
        bodyEl.style.height = `${size}px`
        const padX = side * body.frac
        const padY = vroom * body.frac
        const x = box.l - padX
        const y = box.t - padY
        const w = box.r + padX - x
        const h = box.b + padY - y
        // Round the corners as far as possible while the corner arc still
        // clears the copy's corner by the body's own radius plus a margin:
        // with the copy corner (dx, dy) in from the track's corner, the arc
        // of radius R clears it while R <= dx + dy + sqrt(2·dx·dy).
        const clear = size / 2 + 6 * k
        const dx = Math.max(0, padX - clear)
        const dy = Math.max(0, padY - clear)
        const radius = Math.min(Math.min(w, h) / 2, dx + dy + Math.sqrt(2 * dx * dy))
        el.setAttribute('x', x)
        el.setAttribute('y', y)
        el.setAttribute('width', w)
        el.setAttribute('height', h)
        el.setAttribute('rx', radius)
        el.setAttribute('ry', radius)
        const st = state[i]
        const prevFraction = st.len ? st.s / st.len : body.start
        st.len = el.getTotalLength()
        // Home: the point on the loop's left side level with the headline,
        // found coarsely, then refined, so all three sit on one exact line.
        const midX = x + w / 2
        const miss = (d) => {
          const p = el.getPointAtLength(((d % st.len) + st.len) % st.len)
          return p.x > midX ? Infinity : Math.abs(p.y - lineY)
        }
        const step = st.len / 400
        let best = 0
        for (let k = 0; k < 400; k++) if (miss(k * step) < miss(best)) best = k * step
        for (let k = -40; k <= 40; k++) {
          const d = best + (k / 40) * step
          if (miss(d) < miss(best)) best = d
        }
        st.home = ((best % st.len) + st.len) % st.len
        st.s = prevFraction * st.len
      })
      axisY = lineY
      axisX = (h1 ? copyLeftAt(section, h1.top + h1.height / 2) : box.l) - sr.left - 20
      ready = true
    }

    const frame = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (!ready) layout()

      // Aligned while the headline introduces itself, while a word is
      // hovered, or always for reduced motion.
      const elapsed = now - t0
      const intro = elapsed > convergeDelay && elapsed < convergeDelay + hold + 1200
      const want = calm || intro || focusRef.current ? 1 : 0
      align += (want - align) * (want ? 0.045 : 0.03)

      const focus = focusRef.current
      BODIES.forEach((body, i) => {
        const st = state[i]
        if (!st.len) return
        if (!calm && elapsed > convergeDelay + hold) {
          st.s = (st.s + body.speed * dt * (1 - align)) % st.len
        }
        // Shortest way round the loop to the aligned spot.
        let delta = (st.home - st.s) % st.len
        if (delta > st.len / 2) delta -= st.len
        if (delta < -st.len / 2) delta += st.len
        const d = (st.s + delta * align + st.len) % st.len
        const p = trackRefs.current[i].getPointAtLength(d)
        const hot = focus === body.key
        const el = bodyRefs.current[i]
        el.style.transform = `translate(${p.x - st.size / 2}px, ${p.y - st.size / 2}px) scale(${hot ? 1.35 : 1})`
        el.style.boxShadow = `0 0 ${hot ? 34 : 18}px ${body.glow}${hot ? 0.9 : 0.45})`
      })

      const axis = axisRef.current
      axis.style.opacity = String(Math.max(0, (align - 0.6) / 0.4) * 0.8)
      axis.style.top = `${axisY}px`
      axis.style.width = `${Math.max(0, axisX)}px`

      raf = visible ? requestAnimationFrame(frame) : 0
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    })
    const ro = new ResizeObserver(() => layout())

    // The copy rises into place as it reveals, so measure again once each
    // reveal animation ends (and once more as a backstop).
    const relayout = () => layout()
    const backstop = setTimeout(relayout, 3000)

    io.observe(section)
    ro.observe(section)
    section.addEventListener('animationend', relayout)
    document.fonts?.ready?.then(relayout)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(backstop)
      section.removeEventListener('animationend', relayout)
      io.disconnect()
      ro.disconnect()
    }
  }, [sectionRef])

  return (
    <div className="absolute inset-0 -z-10" aria-hidden="true">
      <div className="absolute -top-48 -left-32 h-96 w-96 rounded-full blur-3xl bg-syz-violet/25" />
      <div className="absolute -top-32 right-0 h-72 w-72 rounded-full blur-3xl bg-syz-sky-400/20" />
      <div className="absolute left-1/2 top-1/2 h-[26rem] w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-syz-violet/15 to-syz-sky-400/10 blur-3xl" />

      <div>
        <svg ref={svgRef} data-intro-orbit-tracks className="absolute inset-0 size-full overflow-visible">
          {BODIES.map((b, i) => (
            <rect
              key={b.key}
              ref={(el) => {
                trackRefs.current[i] = el
              }}
              fill="none"
              stroke={i === 1 ? 'rgba(14,165,233,0.28)' : 'rgba(139,92,246,0.24)'}
              strokeWidth="1"
              strokeDasharray={i === 2 ? '' : '3 7'}
            />
          ))}
        </svg>
        {/* The syzygy axis, drawn while the bodies are lined up */}
        <div data-intro-orbit-tracks>
          <div
            ref={axisRef}
            className="absolute left-0 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-syz-violet-500/70 to-syz-sky/70 opacity-0"
          />
        </div>
        {BODIES.map((b, i) => (
          <div
            key={b.key}
            ref={(el) => {
              bodyRefs.current[i] = el
            }}
            data-intro-orbit-body={b.key}
            className={`absolute left-0 top-0 rounded-full transition-[box-shadow] duration-500 ${b.cls}`}
            style={{ width: b.size, height: b.size }}
          />
        ))}
      </div>
    </div>
  )
}

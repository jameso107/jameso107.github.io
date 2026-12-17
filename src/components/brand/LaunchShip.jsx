import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { START_PROJECT_HREF } from '../../data/routeMeta'

// "Start a project" takes off. Clicking any Start a project link launches a
// small SYZYGY ship built from the logo (violet hull, white cockpit, sky
// engine) from the button, trailing sparks in the brand colour cycle. On the
// homepage it swoops away while the page glides down to the contact form,
// then flies back in and docks on the form, which glows and takes focus. On
// any other page it flies off screen, the browser goes to the homepage form,
// and the ship arrives there to dock.
//
// Mounted once for the whole site (App.jsx). Renders nothing until a launch,
// and steps aside entirely for visitors who prefer reduced motion or who
// open the link in a new tab.
const ARRIVE_KEY = 'syzShipArriving'
const TRAIL_COLORS = ['139,92,246', '147,51,234', '59,130,246', '14,165,233', '34,211,238']

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOut = (p) => 1 - Math.pow(1 - p, 3)
const bez = (a, b, c, d, t) => {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}
const point = (P, t) => ({ x: bez(P[0].x, P[1].x, P[2].x, P[3].x, t), y: bez(P[0].y, P[1].y, P[2].y, P[3].y, t) })

const reducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return true
  }
}

const contactTop = () => {
  const el = document.getElementById('contact')
  return el ? el.getBoundingClientRect().top + window.scrollY - 70 : null
}

// Where the ship docks: the top centre of the contact form, in viewport px.
const dockPoint = () => {
  const form = document.querySelector('#contact form') || document.getElementById('contact')
  if (!form) return null
  const r = form.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + 4 }
}

function Ship({ shipRef }) {
  return (
    <div ref={shipRef} className="pointer-events-none absolute left-0 top-0 will-change-transform" style={{ width: 72, height: 40, marginLeft: -36, marginTop: -20 }}>
      {/* Engine flame: the brand colour cycle, flickering */}
      <div
        className="brand-fill absolute right-[56px] top-1/2 h-3 w-10 origin-right -translate-y-1/2 rounded-full opacity-90 blur-[3px]"
        style={{ animationDuration: '0.6s' }}
      />
      <svg viewBox="0 0 72 40" className="relative size-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="ship-hull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="0.55" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#6d28d9" />
          </linearGradient>
          <radialGradient id="ship-engine" cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#0284c7" />
          </radialGradient>
          <radialGradient id="ship-cockpit" cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e2e8f0" />
          </radialGradient>
        </defs>
        {/* Fins */}
        <path d="M22 13 L12 2 L30 11 Z" fill="#6d28d9" />
        <path d="M22 27 L12 38 L30 29 Z" fill="#6d28d9" />
        {/* Hull */}
        <path d="M14 20 C14 11 30 8 46 9 C58 10 68 15 70 20 C68 25 58 30 46 31 C30 32 14 29 14 20 Z" fill="url(#ship-hull)" />
        {/* Engine: the sky body */}
        <circle cx="15" cy="20" r="7" fill="url(#ship-engine)" style={{ filter: 'drop-shadow(0 0 5px rgba(14,165,233,0.9))' }} />
        {/* Cockpit: the white body */}
        <circle cx="48" cy="20" r="6.5" fill="url(#ship-cockpit)" stroke="rgba(148,163,184,0.8)" strokeWidth="1" />
        <circle cx="46" cy="18" r="2" fill="#fff" />
      </svg>
    </div>
  )
}

export default function LaunchShip() {
  const { pathname } = useLocation()
  const [active, setActive] = useState(false)
  const canvasRef = useRef(null)
  const shipRef = useRef(null)
  const flightRef = useRef(null)
  const pathRef = useRef(pathname)
  pathRef.current = pathname

  // One flight: legs of [path points, duration, easing], played in order on
  // a single rAF loop that also draws the trail. Each leg's path is built
  // when the leg starts, so it can aim at where things are by then.
  const fly = (legs, done) => {
    flightRef.current?.cancel()
    setActive(true)
    let raf = 0
    let cancelled = false
    const sparks = []

    const start = () => {
      const canvas = canvasRef.current
      const ship = shipRef.current
      if (!canvas || !ship) {
        raf = requestAnimationFrame(start)
        return
      }
      const ctx = canvas.getContext('2d')
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = () => {
        canvas.width = window.innerWidth * dpr
        canvas.height = window.innerHeight * dpr
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      size()

      let leg = 0
      let legStart = performance.now()
      let P = legs[0].path()
      let last = point(P, 0)
      let lastNow = legStart

      const frame = (now) => {
        if (cancelled) return
        const L = legs[leg]
        const raw = clamp((now - legStart) / L.ms)
        const t = (L.ease || easeInOut)(raw)
        const p = point(P, t)
        const ahead = point(P, Math.min(1, t + 0.02))
        const angle = Math.atan2(ahead.y - p.y, ahead.x - p.x) || 0
        const scale = L.scale ? L.scale(raw) : 1
        ship.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${angle}rad) scale(${scale})`
        ship.style.opacity = String(L.opacity ? L.opacity(raw) : 1)
        L.onFrame?.(raw)

        // Sparks shed from the engine, drifting back and fading.
        const dt = Math.min(0.05, (now - lastNow) / 1000)
        lastNow = now
        const speed = Math.hypot(p.x - last.x, p.y - last.y)
        const n = Math.min(6, Math.round(speed / 3)) * (L.sparks === false ? 0 : 1)
        for (let i = 0; i < n; i++) {
          const k = i / Math.max(1, n)
          const ex = last.x + (p.x - last.x) * k - Math.cos(angle) * 26 * scale
          const ey = last.y + (p.y - last.y) * k - Math.sin(angle) * 26 * scale
          sparks.push({
            x: ex,
            y: ey,
            vx: -Math.cos(angle) * 30 + (Math.random() - 0.5) * 40,
            vy: -Math.sin(angle) * 30 + (Math.random() - 0.5) * 40,
            r: 1.5 + Math.random() * 2.5,
            life: 1,
            c: TRAIL_COLORS[(sparks.length + i) % TRAIL_COLORS.length],
          })
        }
        last = p

        ctx.clearRect(0, 0, canvas.width, canvas.height)
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i]
          s.life -= dt * 1.4
          if (s.life <= 0) {
            sparks.splice(i, 1)
            continue
          }
          s.x += s.vx * dt
          s.y += s.vy * dt
          ctx.fillStyle = `rgba(${s.c},${s.life * 0.85})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * (0.4 + s.life * 0.6), 0, Math.PI * 2)
          ctx.fill()
        }

        if (raw >= 1) {
          L.onEnd?.()
          leg += 1
          if (leg >= legs.length) {
            // Let the last sparks fade, then clear the stage.
            const fade = () => {
              if (cancelled) return
              ctx.clearRect(0, 0, canvas.width, canvas.height)
              let alive = false
              for (const s of sparks) {
                s.life -= 0.03
                if (s.life > 0) {
                  alive = true
                  ctx.fillStyle = `rgba(${s.c},${s.life * 0.85})`
                  ctx.beginPath()
                  ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
                  ctx.fill()
                }
              }
              if (alive) raf = requestAnimationFrame(fade)
              else {
                setActive(false)
                done?.()
              }
            }
            raf = requestAnimationFrame(fade)
            return
          }
          legStart = now
          P = legs[leg].path()
          last = point(P, 0)
        }
        raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(start)

    flightRef.current = {
      cancel: () => {
        cancelled = true
        cancelAnimationFrame(raf)
        setActive(false)
      },
    }
  }

  // Glide the page to y over ms, in step with the ship.
  const glideTo = (y, ms) => {
    const html = document.documentElement
    const prev = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'
    const from = window.scrollY
    const t0 = performance.now()
    const step = (now) => {
      const p = clamp((now - t0) / ms)
      window.scrollTo(0, from + (y - from) * easeInOut(p))
      if (p < 1) requestAnimationFrame(step)
      else html.style.scrollBehavior = prev
    }
    requestAnimationFrame(step)
  }

  // The landing: in from the top left, settle onto the form, shrink into it.
  const landingLegs = () => [
    {
      ms: 1050,
      ease: easeOut,
      path: () => {
        const W = window.innerWidth
        const T = dockPoint() || { x: W / 2, y: window.innerHeight / 2 }
        return [
          { x: W * 0.15, y: -60 },
          { x: W * 0.1, y: T.y * 0.6 },
          { x: T.x - Math.min(260, W * 0.3), y: T.y - 30 },
          { x: T.x, y: T.y },
        ]
      },
    },
    {
      ms: 450,
      ease: easeInOut,
      sparks: false,
      path: () => {
        const T = dockPoint() || { x: window.innerWidth / 2, y: window.innerHeight / 2 }
        return [T, T, T, { x: T.x + 1, y: T.y }]
      },
      scale: (p) => 1 - 0.75 * p,
      opacity: (p) => 1 - p,
      onEnd: () => {
        const form = document.querySelector('#contact form')
        if (!form) return
        form.classList.remove('ship-docked')
        void form.offsetWidth
        form.classList.add('ship-docked')
        setTimeout(() => form.classList.remove('ship-docked'), 1600)
        form.querySelector('input:not([tabindex="-1"]), textarea')?.focus({ preventScroll: true })
      },
    },
  ]

  // Take-off: lift off the button, then swoop off the bottom right.
  const takeoffLeg = (S, ms = 1150) => ({
    ms,
    ease: easeInOut,
    path: () => {
      const W = window.innerWidth
      const H = window.innerHeight
      const top = Math.max(70, S.y - 220)
      return [
        S,
        { x: S.x - 40, y: S.y - 160 },
        { x: Math.min(W - 60, S.x + W * 0.45), y: top },
        { x: W * 0.72, y: H + 90 },
      ]
    },
    scale: (p) => 0.6 + 0.4 * Math.min(1, p * 4),
  })

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a')
      if (!a || a.getAttribute('href') !== START_PROJECT_HREF || a.target === '_blank') return
      if (reducedMotion()) return
      e.preventDefault()

      const r = a.getBoundingClientRect()
      const S = { x: r.left + r.width / 2, y: r.top + r.height / 2 }

      if (pathRef.current === '/' && document.getElementById('contact')) {
        const y = contactTop()
        setTimeout(() => glideTo(y, 1100), 550)
        // Off screen while the page finishes gliding, so the landing aims at
        // where the form has come to rest.
        const wait = {
          ms: 550,
          sparks: false,
          path: () => {
            const off = { x: -200, y: -200 }
            return [off, off, off, off]
          },
          opacity: () => 0,
        }
        fly([takeoffLeg(S), wait, ...landingLegs()])
      } else {
        try {
          sessionStorage.setItem(ARRIVE_KEY, '1')
        } catch {
          /* storage blocked: just go */
        }
        fly([takeoffLeg(S, 950)], () => {
          window.location.href = START_PROJECT_HREF
        })
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Arriving from another page: dock once the page has settled on the form.
  // The note is cleared only when the landing starts, so a re-run of this
  // effect (React's development double-mount) still finds it.
  useEffect(() => {
    let flag = null
    try {
      flag = sessionStorage.getItem(ARRIVE_KEY)
    } catch {
      /* ignore */
    }
    if (!flag) return undefined
    const clear = () => {
      try {
        sessionStorage.removeItem(ARRIVE_KEY)
      } catch {
        /* ignore */
      }
    }
    if (pathname !== '/' || reducedMotion()) {
      clear()
      return undefined
    }
    let land = 0
    const id = setTimeout(() => {
      clear()
      const y = contactTop()
      if (y != null && Math.abs(window.scrollY - y) > 40) glideTo(y, 500)
      land = setTimeout(() => fly(landingLegs()), 550)
    }, 400)
    return () => {
      clearTimeout(id)
      clearTimeout(land)
    }
    // Only on first mount of a page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => () => flightRef.current?.cancel(), [])

  if (!active) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <Ship shipRef={shipRef} />
    </div>
  )
}

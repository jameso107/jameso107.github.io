import { useEffect, useRef, useState } from 'react'

// The opening: a small spinning bloom of the brand colours (violet, purple,
// blue, sky, cyan) grows at the centre with the wordmark beneath it, then
// opens out and melts into the page, where the hero's aurora carries the same
// colours on. About 1.8s; a click skips to the page.
//
// While it plays, HomePage hides the header logo and text and the hero copy
// (the intro rules in index.css); the callbacks hand over:
//   onStart     the first frame is on screen, so the pre-hydration cover can go
//   onReveal    the hero copy should start rising in
//   onComplete  the cover has faded; unmount this
const REVEAL_MS = 1100
const COMPLETE_MS = 1850

const pinToTop = () => {
  if (!window.scrollY) return
  const html = document.documentElement
  const prev = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'
  window.scrollTo(0, 0)
  html.style.scrollBehavior = prev
}

export default function OpeningAnimation({ onStart, onReveal, onComplete }) {
  const rootRef = useRef(null)
  const [out, setOut] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    let revealed = false
    let done = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      setOut(true)
      onReveal()
    }
    const complete = () => {
      if (done) return
      done = true
      reveal()
      onComplete()
    }

    pinToTop()
    const raf = requestAnimationFrame(() => onStart())
    const t1 = setTimeout(reveal, REVEAL_MS)
    const t2 = setTimeout(complete, COMPLETE_MS)

    // A click skips ahead; the intro owns the viewport while it plays.
    const skip = () => {
      clearTimeout(t1)
      clearTimeout(t2)
      reveal()
      setTimeout(complete, 400)
    }
    const block = (e) => e.preventDefault()
    root.addEventListener('click', skip)
    root.addEventListener('wheel', block, { passive: false })
    root.addEventListener('touchmove', block, { passive: false })

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
      root.removeEventListener('click', skip)
      root.removeEventListener('wheel', block)
      root.removeEventListener('touchmove', block)
    }
  }, [onStart, onReveal, onComplete])

  return (
    <div
      ref={rootRef}
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#f0edfe] transition-opacity duration-700 ease-out ${
        out ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <div
        className={`transition-transform duration-[900ms] ease-[cubic-bezier(0.5,0,0.2,1)] ${out ? 'scale-[6]' : 'scale-100'}`}
      >
        <div className="opening-orb size-28 rounded-full blur-xl sm:size-36" />
      </div>
      <div
        className={`mt-10 text-sm font-semibold tracking-[0.5em] text-syz-ink transition-transform duration-500 ${out ? 'translate-y-2' : ''}`}
        style={{ animation: 'intro-fade-in 0.6s ease 0.35s both' }}
      >
        SYZYGY
      </div>
    </div>
  )
}

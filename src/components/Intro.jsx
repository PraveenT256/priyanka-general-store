import { useEffect, useState } from 'react'
import { STORE_NAME } from '../config.js'

// Opening animation: the shop opens for the day.
// 1. The signboard's letters light up one by one with a warm flicker.
// 2. An "Open" board swings in on its strings.
// 3. The metal shutter rolls up into the sign, then the sign lifts away.
// Plays once per browser tab; any click or key skips it.

const SEEN_KEY = 'grocery-shop:intro-seen'
const SHOW_FOR = 2500 // ms: sign lights up and the board swings in
const OPEN_FOR = 1300 // ms: shutter rolls up and the sign lifts away

function shouldPlay() {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false
  } catch {
    // Storage blocked: just play it.
  }
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export default function Intro() {
  // 'showing' → 'leaving' (shutter rolling up) → 'done' (removed)
  const [stage, setStage] = useState(() => (shouldPlay() ? 'showing' : 'done'))

  useEffect(() => {
    // Hold the page's own animations until the shutter starts to rise.
    document.documentElement.classList.toggle('intro-open', stage === 'showing')
    if (stage === 'done') return

    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      // ignore
    }
    const next = stage === 'showing' ? 'leaving' : 'done'
    const timer = setTimeout(() => setStage(next), stage === 'showing' ? SHOW_FOR : OPEN_FOR)
    return () => clearTimeout(timer)
  }, [stage])

  useEffect(() => {
    if (stage !== 'showing') return
    const skip = () => setStage('leaving')
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [stage])

  if (stage === 'done') return null

  const [first, ...rest] = STORE_NAME.split(' ')
  let letter = 0

  return (
    <div
      className={stage === 'leaving' ? 'intro is-leaving' : 'intro'}
      onClick={() => setStage('leaving')}
      aria-hidden="true"
    >
      <div className="intro-shutter">
        <span className="intro-handle" />
      </div>

      <div className="intro-sign">
        <p className="intro-name">
          {[first, rest.join(' ')].map((line) => (
            <span className="intro-line" key={line}>
              {[...line].map((char, i) => (
                <span className="glow" key={i} style={{ '--c': letter++ }}>
                  {char === ' ' ? ' ' : char}
                </span>
              ))}
            </span>
          ))}
        </p>
        <span className="intro-board">Open</span>
      </div>

      <span className="intro-skip">Tap to skip</span>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { SHELF, STORE_NAME, STORE_TAGLINE } from '../config.js'

// Typing loop timings (ms)
const START_AFTER = 900 // first time: wait for the store name to rise
const TYPE_EVERY = 45 // per letter typed
const ERASE_EVERY = 18 // per letter erased
const HOLD = 2600 // full line stays up to be read
const BEFORE_RETYPE = 450 // pause on an empty line

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Types the text one letter at a time, holds it, erases it, and types it again,
// over and over, with a blinking cursor that follows the letters.
// Waits while the opening animation is showing.
function TypedLine({ text }) {
  const [still] = useState(reduceMotion)
  const [shown, setShown] = useState(still ? text.length : 0)
  const [phase, setPhase] = useState('start') // start → typing → erasing → typing …
  const [wait, setWait] = useState(0) // bumps while the opening animation shows

  useEffect(() => {
    if (still) return
    let delay
    let step
    if (document.documentElement.classList.contains('intro-open')) {
      delay = 200
      step = () => setWait((n) => n + 1)
    } else if (phase === 'start') {
      delay = START_AFTER
      step = () => setPhase('typing')
    } else if (phase === 'typing') {
      if (shown < text.length) {
        delay = TYPE_EVERY
        step = () => setShown((n) => n + 1)
      } else {
        delay = HOLD
        step = () => setPhase('erasing')
      }
    } else if (shown > 0) {
      delay = ERASE_EVERY
      step = () => setShown((n) => n - 1)
    } else {
      delay = BEFORE_RETYPE
      step = () => setPhase('typing')
    }
    const timer = setTimeout(step, delay)
    return () => clearTimeout(timer)
  }, [still, phase, shown, wait, text.length])

  return (
    <p className="hero-tagline">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        {!still && <span className="caret" />}
        {/* invisible rest keeps the line's space so the page doesn't jump */}
        <span className="typed-rest">{text.slice(shown)}</span>
      </span>
    </p>
  )
}

export default function Hero({ inStock }) {
  // "Priyanka" on the first line, "General Store" on the second.
  const [first, ...rest] = STORE_NAME.split(' ')
  const lines = [first, rest.join(' ')]

  // Each letter gets its own place in the sequence so they rise one after another.
  let letterIndex = 0

  return (
    <header className="hero" id="top">
      <div className="hero-panel">
      <h1 aria-label={STORE_NAME}>
        {lines.map((line) => (
          <span className="hero-line" key={line} aria-hidden="true">
            {[...line].map((char, i) => (
              <span className="char" key={i} style={{ '--c': letterIndex++ }}>
                {char === ' ' ? ' ' : char}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <TypedLine text={STORE_TAGLINE} />

      <div className="hero-actions">
        <a className="primary hero-cta" href="#products">
          See products
        </a>
        {inStock > 0 && (
          <span className="hero-count">
            {inStock} {inStock === 1 ? 'product' : 'products'} in stock
          </span>
        )}
      </div>

      {/* Slides right to left without end: the list is shown three times so the loop
          stays seamless even on very wide screens. */}
      <div className="shelf" aria-label="Some of our products" role="region">
        <ul className="shelf-track">
          {[...SHELF, ...SHELF, ...SHELF].map((product, i) => {
            const copy = i >= SHELF.length
            return (
              <li key={i} style={{ '--i': i }} aria-hidden={copy || undefined}>
                <img src={product.src} alt={copy ? '' : product.name} />
              </li>
            )
          })}
        </ul>
      </div>
      </div>
    </header>
  )
}

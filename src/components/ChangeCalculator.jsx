import { useEffect, useRef, useState } from 'react'
import { CHANGE_NOTES, QUICK_NOTES, money } from '../config.js'

// Splits an amount into notes and coins: 427 → 2 × ₹200, 1 × ₹20, 1 × ₹5, 1 × ₹2.
function notesFor(amount) {
  let left = Math.round(amount)
  const result = []
  for (const note of CHANGE_NOTES) {
    const count = Math.floor(left / note)
    if (count) {
      result.push([note, count])
      left -= count * note
    }
  }
  return result
}

const round2 = (n) => Math.round(n * 100) / 100

// Floating "Calculator" button at the bottom of the screen. Opens a panel that
// works out the change to give back: bill amount, what the customer gave, and
// which notes and coins to return.
export default function ChangeCalculator({ total = 0 }) {
  const [open, setOpen] = useState(false)
  const [bill, setBill] = useState('')
  const [given, setGiven] = useState('')
  const billInput = useRef(null)

  useEffect(() => {
    if (!open) return
    billInput.current?.focus()
    const closeOnEscape = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  const billAmount = Number(bill)
  const givenAmount = Number(given)
  const ready = bill !== '' && given !== '' && billAmount > 0
  const change = round2(givenAmount - billAmount)
  const notes = ready && change >= 1 ? notesFor(change) : []

  const clear = () => {
    setBill('')
    setGiven('')
    billInput.current?.focus()
  }

  return (
    <div className="calc-dock">
      {open && (
        <section id="change-calculator" className="calc" aria-label="Change calculator">
          <div className="calc-head">
            <h2>Change to return</h2>
            <button type="button" className="link" onClick={clear}>
              Clear
            </button>
          </div>

          <div className="calc-fields">
            <div className="field">
              <label htmlFor="calc-bill">Bill amount</label>
              <input
                ref={billInput}
                id="calc-bill"
                type="number"
                inputMode="decimal"
                min="0"
                max="10000000"
                step="any"
                placeholder="73"
                value={bill}
                onChange={(e) => setBill(e.target.value)}
              />
              {total > 0 && (
                <button
                  type="button"
                  className="link calc-use-total"
                  onClick={() => setBill(String(round2(total)))}
                >
                  Use stock total {money(total)}
                </button>
              )}
            </div>
            <div className="field">
              <label htmlFor="calc-given">Customer gave</label>
              <input
                id="calc-given"
                type="number"
                inputMode="decimal"
                min="0"
                max="10000000"
                step="any"
                placeholder="500"
                value={given}
                onChange={(e) => setGiven(e.target.value)}
              />
            </div>
          </div>

          <div className="calc-notes" role="group" aria-label="Customer gave">
            {QUICK_NOTES.map((note) => (
              <button
                key={note}
                type="button"
                className="chip"
                aria-pressed={given !== '' && givenAmount === note}
                onClick={() => setGiven(String(note))}
              >
                ₹{note}
              </button>
            ))}
          </div>

          <div className="calc-result" aria-live="polite">
            {!ready ? (
              <p className="calc-hint">Enter the bill and what the customer gave.</p>
            ) : change < 0 ? (
              <>
                <span className="calc-label">Customer still has to pay</span>
                <strong className="calc-amount is-short">{money(-change)}</strong>
              </>
            ) : (
              <>
                <span className="calc-label">Return to customer</span>
                <strong className="calc-amount">{money(change)}</strong>
                {notes.length > 0 && (
                  <p className="calc-breakdown">
                    {notes.map(([note, count]) => `${count} × ₹${note}`).join(', ')}
                    {change !== Math.round(change) && ` (rounded to ₹${Math.round(change)})`}
                  </p>
                )}
                {change === 0 && <p className="calc-breakdown">Exact amount, no change.</p>}
              </>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        className="calc-toggle"
        aria-expanded={open}
        aria-controls="change-calculator"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? 'Close calculator' : 'Calculator'}
      </button>
    </div>
  )
}

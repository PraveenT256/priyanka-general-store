import { useState } from 'react'
import { PORTIONS, money } from '../config.js'
import { useItemPhoto } from '../autoPhoto.js'
import { edgeColor } from '../edgeColor.js'

const roundQty = (n) => Math.round(n * 100) / 100

// 0.2857 kg → "286 g"; 1.4286 kg → "1.43 kg" (ml / L for litre items).
function weightFor(amountInUnits, unit) {
  const [big, small] = unit === 'L' ? ['L', 'ml'] : ['kg', 'g']
  if (amountInUnits >= 1) return `${roundQty(amountInUnits)} ${big}`
  return `${Math.round(amountInUnits * 1000)} ${small}`
}

export default function ItemRow({ item, isNew, isEditing, onEdit, onQty, onRemove }) {
  const [confirming, setConfirming] = useState(false)
  const soldOut = item.qty <= 0
  const photo = useItemPhoto(item)
  // If a picture can't be downloaded, show the first letter instead of an empty box.
  const [failedPhoto, setFailedPhoto] = useState(null)
  const showPhoto = photo && photo !== failedPhoto
  // Background colour picked from the picture's edges, so it blends in.
  const [backdrop, setBackdrop] = useState(null)
  // Any amount typed by the shop owner: grams for kg items, ml for litre items.
  const [customAmount, setCustomAmount] = useState('')
  const smallUnit = item.unit === 'L' ? 'ml' : 'g'
  // Any money amount typed: shows how much weight (or volume) it buys.
  const [moneyAmount, setMoneyAmount] = useState('')

  const classes = ['row', isNew && 'is-new', isEditing && 'is-editing'].filter(Boolean).join(' ')

  return (
    <li className={classes}>
      <span className="thumb" style={showPhoto && backdrop ? { background: backdrop } : undefined}>
        {showPhoto ? (
          <img
            src={photo}
            alt=""
            crossOrigin="anonymous"
            onLoad={(e) => setBackdrop(edgeColor(e.currentTarget))}
            onError={() => setFailedPhoto(photo)}
          />
        ) : (
          <span aria-hidden="true">{item.name.trim().charAt(0)}</span>
        )}
      </span>
      <div className="card-body">
      <div className="line">
        <button className="name" onClick={onEdit} aria-label={`Edit ${item.name}`}>
          {item.name}
        </button>
        <span className="price">
          {money(item.price)}
          <span className="per"> / {item.unit}</span>
        </span>
      </div>

      {PORTIONS[item.unit] && (
        <dl className="portions" aria-label={`${item.name} price by weight`}>
          {PORTIONS[item.unit].map((portion) => (
            <div key={portion.label}>
              <dt>{portion.label}</dt>
              <dd>{money(item.price * portion.of)}</dd>
            </div>
          ))}
        </dl>
      )}

      {PORTIONS[item.unit] && (
        <div className="custom-amount">
          <label htmlFor={`amount-${item.id}`}>Price for</label>
          <input
            id={`amount-${item.id}`}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="300"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
          />
          <span>{smallUnit}</span>
          <output htmlFor={`amount-${item.id}`} aria-live="polite">
            {Number(customAmount) > 0 ? money((item.price * Number(customAmount)) / 1000) : ''}
          </output>
        </div>
      )}

      {PORTIONS[item.unit] && item.price > 0 && (
        <div className="custom-amount">
          <label htmlFor={`money-${item.id}`}>Weight for ₹</label>
          <input
            id={`money-${item.id}`}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="20"
            value={moneyAmount}
            onChange={(e) => setMoneyAmount(e.target.value)}
          />
          <output htmlFor={`money-${item.id}`} aria-live="polite">
            {Number(moneyAmount) > 0 ? weightFor(Number(moneyAmount) / item.price, item.unit) : ''}
          </output>
        </div>
      )}

      <div className="controls">
        <div className="stepper">
          <button
            onClick={() => onQty(Math.max(0, roundQty(item.qty - 1)))}
            disabled={soldOut}
            aria-label={`One less ${item.name}`}
          >
            −
          </button>
          <span className={soldOut ? 'qty sold-out' : 'qty'}>
            {soldOut ? 'Sold out' : `${roundQty(item.qty)} ${item.unit}`}
          </span>
          <button onClick={() => onQty(roundQty(item.qty + 1))} aria-label={`One more ${item.name}`}>
            +
          </button>
        </div>

        <span className="total" title={`${roundQty(item.qty)} × ${money(item.price)}`}>
          {soldOut ? '' : money(item.price * item.qty)}
        </span>

      </div>

      <div className="card-foot">
        <button
          className={confirming ? 'remove is-confirming' : 'remove'}
          onClick={() => (confirming ? onRemove() : setConfirming(true))}
          onBlur={() => setConfirming(false)}
          aria-label={confirming ? `Tap again to delete ${item.name}` : `Delete ${item.name}`}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{confirming ? 'Tap again to delete' : 'Delete'}</span>
        </button>
      </div>
      </div>
    </li>
  )
}

import { useRef, useState } from 'react'
import { CATEGORIES, UNITS, money } from '../config.js'
import { useItemPhoto, usePhotoChoices } from '../autoPhoto.js'
import { LIMITS } from '../safety.js'

// The parent gives this form a new `key` whenever the item being edited changes,
// so the starting values below are always correct for that item.
export default function AddItemForm({ editing, knownCategories, onAdd, onSave, onCancel }) {
  const [name, setName] = useState(editing?.name ?? '')
  const [category, setCategory] = useState(editing?.category ?? CATEGORIES[0])
  const [price, setPrice] = useState(editing ? String(editing.price) : '')
  const [qty, setQty] = useState(editing ? String(editing.qty) : '1')
  const [unit, setUnit] = useState(editing?.unit ?? UNITS[0])
  // A picture picked with "Try another picture" (or one uploaded in an earlier version).
  const [photo, setPhoto] = useState(editing?.photo ?? '')
  const nameInput = useRef(null)

  // Wait for typing to pause before looking a picture up online.
  const preview = useItemPhoto({ name, photo, category }, 600)
  const [failedPreview, setFailedPreview] = useState(null)

  // Step through the pictures found for this name until one is recognisable.
  // Going back to the first one means "automatic" again.
  const choices = usePhotoChoices({ name, category }, 600)
  const showNextPicture = () => {
    const next = choices[(choices.indexOf(preview) + 1) % choices.length]
    setPhoto(next === choices[0] ? '' : next)
  }
  const hasTotal = price !== '' && qty !== '' && Number(qty) > 0
  const total = Number(price) * Number(qty)

  const suggestions = [...new Set([...CATEGORIES, ...knownCategories])]

  const submit = (event) => {
    event.preventDefault()
    const item = {
      name: name.trim(),
      category: category.trim() || 'Other',
      price: Math.round(Number(price) * 100) / 100,
      qty: Number(qty),
      unit,
      photo: photo || undefined,
    }

    if (editing) {
      onSave(item)
      return
    }

    onAdd(item)
    // Keep category and unit, since items are usually added in batches.
    setName('')
    setPrice('')
    setQty('1')
    setPhoto('')
    nameInput.current?.focus()
  }

  return (
    <form className="add" onSubmit={submit}>
      <h2 className="panel-title">{editing ? 'Edit product' : 'Add a product'}</h2>

      <div className="field field-name">
        <label htmlFor="name">Product name</label>
        <input
          id="name"
          ref={nameInput}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tomatoes"
          autoComplete="off"
          maxLength={LIMITS.name}
          required
          pattern=".*\S.*"
          title="Enter an item name"
          autoFocus={Boolean(editing)}
        />
      </div>

      <div className="field field-category">
        <label htmlFor="category">Category</label>
        <input
          id="category"
          list="categories"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          autoComplete="off"
          maxLength={LIMITS.category}
        />
        <datalist id="categories">
          {suggestions.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <div className="field field-qty">
        <label htmlFor="qty">In stock</label>
        <input
          id="qty"
          type="number"
          inputMode="decimal"
          min="0"
          max={LIMITS.qty}
          step="any"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          required
        />
      </div>

      <div className="field field-unit">
        <label htmlFor="unit">Unit</label>
        <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
          {UNITS.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>
      </div>

      <div className="field field-price">
        <label htmlFor="price">Price per {unit}</label>
        <input
          id="price"
          type="number"
          inputMode="decimal"
          min="0"
          max={LIMITS.price}
          step="0.01"
          placeholder="0.00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
      </div>

      <p className="form-total" aria-live="polite">
        {hasTotal
          ? `${Number(qty)} ${unit} × ${money(Number(price))} = ${money(total)}`
          : 'Enter the stock and price to see the total.'}
      </p>

      {/* Picture preview: only shown once a picture is found for the name. */}
      {preview && preview !== failedPreview && (
        <div className="photo-field">
          <span className="thumb">
            <img src={preview} alt="" onError={() => setFailedPreview(preview)} />
          </span>
          <div className="photo-actions">
            {choices.length > 1 && (
              <button type="button" className="link" onClick={showNextPicture}>
                Try another picture ({Math.max(choices.indexOf(preview), 0) + 1} of {choices.length})
              </button>
            )}
            {photo && (
              <button type="button" className="link" onClick={() => setPhoto('')}>
                Use automatic picture
              </button>
            )}
          </div>
        </div>
      )}

      <div className="actions">
        <button type="submit" className="primary">
          {editing ? 'Save changes' : 'Add item'}
        </button>
        {editing && (
          <button type="button" className="link" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

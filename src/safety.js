import { UNITS } from './config.js'

// Everything saved in the browser or received from the internet passes through
// here before the app uses it, so damaged or tampered data can't break the page
// or point pictures at unexpected places.

export const LIMITS = {
  name: 80, // characters
  category: 40, // characters
  price: 1_000_000, // ₹ per unit
  qty: 100_000, // units in stock
}

// Pictures may only come from: the app's own folder, a photo saved in this browser,
// or the two public image servers the automatic search uses.
const ALLOWED_PICTURES = [
  /^\/images\/[\w.-]+$/,
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/,
  /^https:\/\/images\.openfoodfacts\.org\/[\w./%-]+$/,
  /^https:\/\/(upload|thumb)\.wikimedia\.org\/[\w./%()?=&,-]+$/,
]

export function safePicture(url) {
  return typeof url === 'string' &&
    url.length < 300_000 &&
    ALLOWED_PICTURES.some((pattern) => pattern.test(url))
    ? url
    : undefined
}

// Plain text only: no control characters, trimmed, and not too long.
const cleanText = (value, max) =>
  String(value ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max)

// A number that is real, not negative, and not absurdly large.
const cleanNumber = (value, max) => {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

// Returns a safe copy of one product, or null if it isn't a usable product.
export function cleanItem(raw) {
  if (!raw || typeof raw !== 'object') return null
  const name = cleanText(raw.name, LIMITS.name)
  if (!name) return null
  const item = {
    id: typeof raw.id === 'string' && /^[\w-]{1,40}$/.test(raw.id) ? raw.id : newId(),
    name,
    category: cleanText(raw.category, LIMITS.category) || 'Other',
    price: Math.round(cleanNumber(raw.price, LIMITS.price) * 100) / 100,
    qty: Math.round(cleanNumber(raw.qty, LIMITS.qty) * 100) / 100,
    unit: UNITS.includes(raw.unit) ? raw.unit : 'pcs',
  }
  const photo = safePicture(raw.photo)
  if (photo) item.photo = photo
  return item
}

export const cleanItems = (list) =>
  Array.isArray(list) ? list.map(cleanItem).filter(Boolean) : []

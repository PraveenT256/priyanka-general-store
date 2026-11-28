import { useEffect, useState } from 'react'
import { builtInPhotoFor, cleanName, photoFor } from './config.js'
import { safePicture } from './safety.js'

// Finds pictures for an item automatically from its name, using Open Food Facts,
// a free product database (no account or key needed). Only branded products are
// used (Tata, Aashirvaad, Amul, ...), so the picture is a packet you'd recognise.
// Several options are kept so the shop owner can pick the most recognisable one.
// Results are remembered in the browser so each name is only looked up once.

// Only names that found pictures are remembered across visits. Names that found
// nothing are only skipped until the page is reloaded, so they get another try.
// v6: forget results remembered before the better ranking (e.g. "Garlic Spread").
const CACHE_KEY = 'grocery-shop:photo-cache-v6'

// Remembered results are checked again when read back: only allowed picture addresses.
function loadCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY))
    if (!saved || typeof saved !== 'object') return {}
    const clean = {}
    for (const [key, urls] of Object.entries(saved)) {
      const safe = Array.isArray(urls) ? urls.map(safePicture).filter(Boolean) : []
      if (safe.length) clean[key.slice(0, 80)] = safe
    }
    return clean
  } catch {
    return {}
  }
}
let cache = loadCache()
const noResults = new Set()
const pending = new Map()
const known = (key) => key in cache || noResults.has(key)

const saveCache = () => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Storage full: we'll just look it up again next time.
  }
}

// Rate limit: at most 2 searches at a time, with a short gap between them, so a
// long product list doesn't flood the free service (it limits busy users).
const MAX_AT_ONCE = 2
const GAP_MS = 300
let running = 0
const waiting = []

function rateLimited(task) {
  return new Promise((resolve, reject) => {
    waiting.push({ task, resolve, reject })
    startNext()
  })
}

function startNext() {
  while (running < MAX_AT_ONCE && waiting.length) {
    const { task, resolve, reject } = waiting.shift()
    running++
    task()
      .then(resolve, reject)
      .finally(() =>
        setTimeout(() => {
          running--
          startNext()
        }, GAP_MS),
      )
  }
}

// Downloads and reads one answer. The whole download counts toward the rate limit,
// not just the start of it. The service is sometimes slow: wait up to 15 seconds,
// and try once more if it fails.
async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), credentials: 'omit' })
  if (!res.ok) throw new Error(`Open Food Facts answered ${res.status}`)
  return res.json()
}

const fetchJson = (url) => rateLimited(() => getJson(url).catch(() => getJson(url)))

const keyFor = ({ name = '' }) => name.trim().toLowerCase()

// Try the full cleaned name first, then the last word (usually the product,
// like "atta"), then the first word (usually the brand).
async function search(name) {
  const cleaned = cleanName(name)
  const words = cleaned.split(' ').filter(Boolean)
  const attempts = [...new Set([cleaned, words.at(-1), words[0]].filter(Boolean))]
  for (const query of attempts) {
    const urls = await searchOnce(query)
    if (urls.length) return urls
  }
  return []
}

async function searchOnce(query) {
  const data = await fetchJson(
    // 50 results: for common produce like garlic, the first 20 are often entries
    // without photos, and plain packs (Waitrose, Tesco, ...) come a little later.
    'https://search.openfoodfacts.org/search?page_size=50&fields=product_name,brands,image_front_url&q=' +
      encodeURIComponent(query),
  )

  const words = query.split(/\s+/).filter(Boolean)
  if (!Array.isArray(data?.hits)) return []

  // Best match first:
  //   0  named exactly what you typed ("Garlic")
  //   1  contains every word, plus a few others ("Peeled garlic cloves")
  //   2  contains every word in a longer name ("Garlic spread with herbs")
  //   3  everything else
  // Within each group, shorter (plainer) names come first.
  const titleOf = (hit) =>
    [hit.product_name].flat().join(' ').toLowerCase().replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ').trim()
  const rank = (hit) => {
    const title = titleOf(hit)
    if (title === words.join(' ')) return 0
    if (!words.every((w) => title.includes(w))) return 3
    return title.split(' ').length <= words.length + 2 ? 1 : 2
  }
  // Only branded products with a front photo.
  const branded = (hit) =>
    hit.image_front_url && [hit.brands].flat().join('').replace(/^xx:/, '').trim() !== ''
  const hits = data.hits
    .filter(branded)
    .map((hit, order) => ({ hit, order, rank: rank(hit), length: titleOf(hit).length }))
    .sort((a, b) => a.rank - b.rank || a.length - b.length || a.order - b.order)
  const urls = hits
    .map(({ hit }) => safePicture(hit.image_front_url)) // only addresses on the allowed list
    .filter(Boolean)
  return [...new Set(urls)]
}

function findPhotos(item) {
  const key = keyFor(item)
  if (!key || known(key)) return Promise.resolve()
  if (!pending.has(key)) {
    const job = search(item.name.trim())
      .then((urls) => {
        if (!urls.length) {
          noResults.add(key)
          return
        }
        cache[key] = urls
        saveCache()
      })
      // Offline or the service is down: don't remember, so it retries later.
      .catch(() => {})
      .finally(() => pending.delete(key))
    pending.set(key, job)
  }
  return pending.get(key)
}

// Looks pictures up for an item (after `delay` ms, so typing can pause first).
function useLookup(item, { delay = 0, skip = false } = {}) {
  const key = keyFor(item)
  const [, refresh] = useState(0)

  useEffect(() => {
    if (skip || !key || known(key)) return
    let active = true
    const timer = setTimeout(() => {
      findPhotos(item).then(() => active && refresh((n) => n + 1))
    }, delay)
    return () => {
      active = false
      clearTimeout(timer)
    }
    // `item` is a fresh object each render; `key` captures the parts that matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, key, delay])

  return cache[key] ?? []
}

// The picture to show for an item: the one you picked or uploaded, then a
// built-in one, then the best one found online.
export function useItemPhoto(item, delay = 0) {
  const own = photoFor(item)
  const found = useLookup(item, { delay, skip: Boolean(own) })
  return own || found[0] || null
}

// Every picture you can pick from for this name. The first is the automatic one.
export function usePhotoChoices(item, delay = 0) {
  const found = useLookup(item, { delay })
  const builtIn = builtInPhotoFor(item.name)
  return [...new Set([builtIn, ...found].filter(Boolean))]
}

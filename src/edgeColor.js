// Finds the colour around the edges of a loaded picture, so the space around
// the product can be filled with a matching background.

const SIZE = 40
const cache = new Map()

export function edgeColor(img) {
  if (cache.has(img.src)) return cache.get(img.src)

  let color = null
  try {
    const canvas = document.createElement('canvas')
    canvas.width = SIZE
    canvas.height = SIZE
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(img, 0, 0, SIZE, SIZE)
    const { data } = ctx.getImageData(0, 0, SIZE, SIZE)

    let r = 0
    let g = 0
    let b = 0
    let count = 0
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        // Only the outer two pixels on each side.
        if (x > 1 && x < SIZE - 2 && y > 1 && y < SIZE - 2) continue
        const i = (y * SIZE + x) * 4
        if (data[i + 3] < 128) continue // see-through pixels don't count
        r += data[i]
        g += data[i + 1]
        b += data[i + 2]
        count++
      }
    }
    if (count) color = `rgb(${Math.round(r / count)} ${Math.round(g / count)} ${Math.round(b / count)})`
  } catch {
    // The picture's server doesn't allow reading its pixels. Keep the default background.
  }

  cache.set(img.src, color)
  return color
}

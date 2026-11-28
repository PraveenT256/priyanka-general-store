// Change these to match your shop.

export const STORE_NAME = 'Priyanka General Store'
export const STORE_TAGLINE =
  'Atta, maida, sooji, sugar, mishri, onions, potatoes and everyday groceries.'

// Products standing on the shelf at the top of the page (pictures in public/images).
export const SHELF = [
  { name: 'Aashirvaad Atta', src: '/images/atta.png' },
  { name: 'Patanjali Maida', src: '/images/maida.jpg' },
  { name: 'Sooji', src: '/images/sooji.png' },
  { name: 'Tata Salt', src: '/images/salt.webp' },
  { name: 'Sugar', src: '/images/sugar.png' },
  { name: 'Mishri', src: '/images/mishri.jpg' },
  { name: 'Onions', src: '/images/onion.jpg' },
  { name: 'Potatoes', src: '/images/potato.png' },
]

// Currency code used to format prices, e.g. 'USD', 'INR', 'EUR', 'GBP'.
export const CURRENCY = 'INR'

// How numbers are written. 'en-IN' gives ₹1,25,000.00 style grouping.
export const LOCALE = 'en-IN'

// Units an item can be sold in.
export const UNITS = ['pcs', 'kg', 'g', 'L', 'ml', 'pack', 'dozen']

// Smaller amounts to show prices for, by unit. `of` is the share of 1 kg / 1 L.
// Units not listed here (pcs, pack, dozen, g, ml) show no breakdown.
export const PORTIONS = {
  kg: [
    { label: '1 kg', of: 1 },
    { label: '½ kg', of: 0.5 },
    { label: '250 g', of: 0.25 },
    { label: '150 g', of: 0.15 },
  ],
  L: [
    { label: '1 L', of: 1 },
    { label: '½ L', of: 0.5 },
    { label: '250 ml', of: 0.25 },
    { label: '150 ml', of: 0.15 },
  ],
}

// Notes and coins used to give change, largest first (change calculator).
export const CHANGE_NOTES = [500, 200, 100, 50, 20, 10, 5, 2, 1]
// Quick buttons for what the customer hands over.
export const QUICK_NOTES = [10, 20, 50, 100, 200, 500]

// Suggested categories. You can still type any category you like.
// The first one is picked by default for new items.
export const CATEGORIES = [
  'Groceries',
  'Fruit & vegetables',
  'Dairy & eggs',
  'Bakery',
  'Meat & fish',
  'Pantry',
  'Drinks',
  'Snacks',
  'Household',
]

// Photos that come with the app, matched by item name (not case-sensitive).
// Sizes and other spellings are ignored, so "Ashirvad Atta 5kg" still finds "atta".
// Put the image in public/images and add a line here.
export const BUILT_IN_PHOTOS = {
  sugar: '/images/sugar.png',
  salt: '/images/salt.webp',
  'tata salt': '/images/salt.webp',
  sooji: '/images/sooji.png',
  rava: '/images/sooji.png',
  semolina: '/images/sooji.png',
  atta: '/images/atta.png',
  'aashirvaad atta': '/images/atta.png',
  maida: '/images/maida.jpg',
  'patanjali maida': '/images/maida.jpg',
  potato: '/images/potato.png',
  potatoes: '/images/potato.png',
  onion: '/images/onion.jpg',
  onions: '/images/onion.jpg',
  mishri: '/images/mishri.jpg',
  'dhaga mishri': '/images/mishri.jpg',
  'rock sugar': '/images/mishri.jpg',
  'sugar candy': '/images/mishri.jpg',
  'mishri sugar': '/images/mishri.jpg',
}

// Real photos of loose fruit and vegetables (from Wikimedia Commons, see
// public/images/CREDITS.txt). These only match when the name is just the produce,
// optionally with words like "fresh" or "red", so "Tomato Ketchup" or
// "Red Chilli Powder" keep their packet pictures.
const P = (file) => `/images/produce/${file}.jpg`
export const PRODUCE_PHOTOS = {
  garlic: P('garlic'),
  ginger: P('ginger'),
  'ginger root': P('ginger'),
  tomato: P('tomato'),
  tomatoes: P('tomato'),
  chilli: P('green-chilli'),
  chillies: P('green-chilli'),
  chili: P('green-chilli'),
  chilies: P('green-chilli'),
  coriander: P('coriander'),
  'coriander leaves': P('coriander'),
  cilantro: P('coriander'),
  lemon: P('lemon'),
  lemons: P('lemon'),
  carrot: P('carrot'),
  carrots: P('carrot'),
  cabbage: P('cabbage'),
  'patta gobhi': P('cabbage'),
  'patta gobi': P('cabbage'),
  'band gobhi': P('cabbage'),
  cauliflower: P('cauliflower'),
  gobhi: P('cauliflower'),
  gobi: P('cauliflower'),
  'phool gobhi': P('cauliflower'),
  'phool gobi': P('cauliflower'),
  brinjal: P('brinjal'),
  brinjals: P('brinjal'),
  eggplant: P('brinjal'),
  cucumber: P('cucumber'),
  cucumbers: P('cucumber'),
  spinach: P('spinach'),
  banana: P('banana'),
  bananas: P('banana'),
  apple: P('apple'),
  apples: P('apple'),
}

// Words that only describe produce; ignored when matching produce photos.
const DESCRIBING = new Set([
  'fresh', 'desi', 'organic', 'local', 'red', 'green', 'small', 'big', 'loose',
  'new', 'premium', 'indian', 'farm', 'leaves', 'leaf',
])

// Other spellings people use, mapped to the spelling used above and on packets.
// Add your own here.
export const SEARCH_SPELLINGS = {
  misri: 'mishri',
  mishree: 'mishri',
  misree: 'mishri',
  adrak: 'ginger',
  adrakh: 'ginger',
  tamatar: 'tomato',
  tamater: 'tomato',
  tamaatar: 'tomato',
  mirch: 'chilli',
  mirchi: 'chilli',
  hari: 'green',
  dhania: 'coriander',
  dhaniya: 'coriander',
  kothmir: 'coriander',
  nimbu: 'lemon',
  nimboo: 'lemon',
  limbu: 'lemon',
  gajar: 'carrot',
  baingan: 'brinjal',
  baigan: 'brinjal',
  bengan: 'brinjal',
  kheera: 'cucumber',
  khira: 'cucumber',
  palak: 'spinach',
  kela: 'banana',
  kele: 'banana',
  seb: 'apple',
  saib: 'apple',
  lahsun: 'garlic',
  lehsun: 'garlic',
  lasun: 'garlic',
  lehsan: 'garlic',
  lahsan: 'garlic',
  aloo: 'potato',
  alu: 'potato',
  aaloo: 'potato',
  batata: 'potato',
  potatos: 'potato',
  pyaz: 'onion',
  pyaaz: 'onion',
  pyaj: 'onion',
  piyaz: 'onion',
  piyaj: 'onion',
  kanda: 'onion',
  onian: 'onion',
  onoin: 'onion',
  aata: 'atta',
  ata: 'atta',
  mayda: 'maida',
  meda: 'maida',
  maeda: 'maida',
  ashirvad: 'aashirvaad',
  ashirvaad: 'aashirvaad',
  ashirwad: 'aashirvaad',
  aashirwad: 'aashirvaad',
  suji: 'sooji',
  rawa: 'rava',
  daal: 'dal',
  dhal: 'dal',
  arhar: 'toor',
  tuvar: 'toor',
  besen: 'besan',
  chawal: 'rice',
  chini: 'sugar',
  namak: 'salt',
  haldi: 'turmeric',
}

// "Ashirvad Atta 5kg" → "aashirvaad atta": drop sizes and fix common spellings.
const SIZE = /\b\d+(\.\d+)?\s*(kg|kgs|g|gm|gms|gram|grams|ml|l|ltr|litre|liter|pcs|pc|pack|packet)?\b/g
export function cleanName(name = '') {
  return name
    .toLowerCase()
    .replace(SIZE, ' ')
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => SEARCH_SPELLINGS[word] ?? word)
    .join(' ')
}

// Produce photo only when the name is just the produce: "Hari Mirch" → chilli,
// "Fresh Tomatoes 1kg" → tomato, but "Tomato Ketchup" → none.
function producePhotoFor(cleaned) {
  const words = cleaned.split(' ').filter((w) => w && !DESCRIBING.has(w))
  return words.length ? (PRODUCE_PHOTOS[words.join(' ')] ?? null) : null
}

// The built-in photo for a name: the whole name first, then loose produce, then
// each word from the last one back ("Red onions" → "onions", "Onion (red)" → "onion").
export function builtInPhotoFor(name = '') {
  const cleaned = cleanName(name)
  if (BUILT_IN_PHOTOS[cleaned]) return BUILT_IN_PHOTOS[cleaned]
  const produce = producePhotoFor(cleaned)
  if (produce) return produce
  const word = cleaned.split(' ').reverse().find((w) => BUILT_IN_PHOTOS[w])
  return word ? BUILT_IN_PHOTOS[word] : null
}

// A photo you picked or uploaded wins; otherwise use a built-in one if the name matches.
export const photoFor = ({ name = '', photo }) => photo || builtInPhotoFor(name) || null

const formatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
})

export const money = (value) => formatter.format(value)

// Categories, colours and other fixed lists used across the app.

export const CATEGORIES = [
  { id: 'tops', name: 'Tops', jp: 'トップス', color: 'pink',
    subs: ['tanks', 'corsets', 'shirts', 'baggy', 'full sleeves', 'going out', 'sweaters'] },
  { id: 'bottoms', name: 'Bottoms', jp: 'ボトムス', color: 'cyan',
    subs: ['jeans', 'jorts/pants', 'shorts', 'skirts'] },
  { id: 'jackets', name: 'Jackets', jp: 'ジャケット', color: 'yellow', subs: ['jackets'] },
  { id: 'accessories', name: 'Accessories', jp: 'アクセ', color: 'red', subs: ['jewelry', 'scarf'] },
  { id: 'shoes', name: 'Shoes', jp: 'シューズ', color: 'cyan', subs: ['shoes'] },
  { id: 'bags', name: 'Bags', jp: 'バッグ', color: 'pink', subs: ['purse', 'backpack'] },
]

export const catById = (id) => CATEGORIES.find((c) => c.id === id)

// Named colours, in the order "Sort by colour" uses.
export const COLORS = [
  { name: 'white', hex: '#f7f5ef' },
  { name: 'cream', hex: '#efe3c4' },
  { name: 'beige', hex: '#d8c09a' },
  { name: 'yellow', hex: '#ffe14d' },
  { name: 'orange', hex: '#ff8a2a' },
  { name: 'red', hex: '#e8251a' },
  { name: 'pink', hex: '#ff4fa0' },
  { name: 'purple', hex: '#9b5de5' },
  { name: 'blue', hex: '#3a7bff' },
  { name: 'light blue', hex: '#7fd8f0' },
  { name: 'denim', hex: '#4a6fa5' },
  { name: 'navy', hex: '#1f2a5a' },
  { name: 'green', hex: '#3fbf6b' },
  { name: 'brown', hex: '#7a4b2a' },
  { name: 'grey', hex: '#9a9a9a' },
  { name: 'black', hex: '#1a1a1a' },
  { name: 'multi', hex: 'conic-gradient(#ff4fa0,#ffe14d,#2ee6ff,#ff4fa0)' },
]
export const colorRank = (name) => {
  const i = COLORS.findIndex((c) => c.name === name)
  return i < 0 ? 99 : i
}
export const colorHex = (name) => (COLORS.find((c) => c.name === name) || COLORS[14]).hex

export const PATTERNS = ['solid', 'striped', 'plaid', 'graphic', 'floral', 'denim', 'animal', 'checked', 'lace', 'other']
export const SEASONS = ['all year', 'summer', 'winter', 'spring/fall']

// Outfit maker slots, from back layer to front layer.
export const SLOTS = [
  { id: 'outer', label: 'Jacket / sweater', jp: 'アウター', cats: ['jackets', 'tops'],
    pick: (i) => i.cat === 'jackets' || i.sub === 'sweaters' },
  { id: 'bottom', label: 'Bottom', jp: 'ボトム', cats: ['bottoms'], pick: (i) => i.cat === 'bottoms' },
  { id: 'top', label: 'Top', jp: 'トップ', cats: ['tops'], pick: (i) => i.cat === 'tops' },
  { id: 'shoes', label: 'Shoes', jp: 'くつ', cats: ['shoes'], pick: (i) => i.cat === 'shoes' },
  { id: 'bag', label: 'Bag', jp: 'バッグ', cats: ['bags'], pick: (i) => i.cat === 'bags' },
  { id: 'acc1', label: 'Accessory', jp: 'アクセ', cats: ['accessories'], pick: (i) => i.cat === 'accessories' },
  { id: 'acc2', label: 'Accessory 2', jp: 'アクセ', cats: ['accessories'], pick: (i) => i.cat === 'accessories' },
]

// Where each slot sits in the collage (percent of the frame).
export const LAYOUT = {
  outer: { left: 2, top: 9, width: 56, height: 58, z: 1 },
  bottom: { left: 25, top: 40, width: 46, height: 52, z: 2 },
  top: { left: 22, top: 5, width: 50, height: 40, z: 3 },
  shoes: { left: 48, top: 73, width: 36, height: 24, z: 4 },
  bag: { left: 61, top: 33, width: 36, height: 30, z: 5 },
  acc1: { left: 64, top: 4, width: 30, height: 22, z: 6 },
  acc2: { left: 3, top: 71, width: 28, height: 24, z: 6 },
}

export const CAL_COLS = 3 // days per row on the calendar

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const todayKey = () => dateKey(new Date())
export function dateKey(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
export function prettyDate(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

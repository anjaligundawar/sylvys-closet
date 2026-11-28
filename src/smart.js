// Phase 2 helpers: on-phone background removal and Gemini auto-tagging.
import { CATEGORIES, COLORS, PATTERNS, SEASONS } from './data.js'

const PREVIEW = import.meta.env.VITE_PREVIEW === '1'

// ---------- settings stored on this phone only ----------
const KEY = 'sc-gemini-key'
const MODEL = 'sc-gemini-model'
const store = {
  get: (k) => { try { return localStorage.getItem(k) || '' } catch { return '' } },
  set: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { /* ignore */ } },
}
export const getGeminiKey = () => store.get(KEY)
export const setGeminiKey = (v) => store.set(KEY, v.trim())
export const getGeminiModel = () => store.get(MODEL) || 'gemini-flash-latest'
export const setGeminiModel = (v) => store.set(MODEL, v.trim())

// ---------- image helpers ----------
function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })
}
function canvasFor(img, max) {
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k))
  c.height = Math.max(1, Math.round(img.height * k))
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c
}
const toDataURL = (c) => {
  const w = c.toDataURL('image/webp', 0.88)
  return w.startsWith('data:image/webp') ? w : c.toDataURL('image/png')
}

// A downscaled JPEG of the original photo, for Gemini.
export async function photoForTagging(file) {
  const url = URL.createObjectURL(file)
  try {
    const c = canvasFor(await loadImage(url), 768)
    return c.toDataURL('image/jpeg', 0.85)
  } finally { URL.revokeObjectURL(url) }
}

// Crop away transparent margins so pieces sit snugly in the outfit collage.
function trim(c) {
  const ctx = c.getContext('2d')
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height)
  let x0 = width, y0 = height, x1 = -1, y1 = -1
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  }
  if (x1 < 0) return c
  const pad = 6
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(width - 1, x1 + pad); y1 = Math.min(height - 1, y1 + pad)
  const out = document.createElement('canvas')
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height)
  return out
}

export const bgRemovalAvailable = () => !PREVIEW

// Cut the garment out of its background, on the phone. First run downloads the model (about 40 MB), then it's cached.
export async function removeBg(file, onProgress) {
  if (PREVIEW) throw new Error('Background removal works in the installed app, not in this preview.')
  let removeBackground
  try { ({ removeBackground } = await import('@imgly/background-removal')) } catch { throw new Error('Could not load the cutout tool. Check your connection.') }
  const url = URL.createObjectURL(file)
  try {
    const small = canvasFor(await loadImage(url), 1024)
    const blob = await removeBackground(await new Promise((r) => small.toBlob(r, 'image/png')), {
      model: 'isnet_quint8',
      output: { format: 'image/png' },
      progress: (key, cur, total) => { if (onProgress && key.startsWith('fetch')) onProgress(total ? cur / total : 0) },
    })
    const cut = URL.createObjectURL(blob)
    try { return toDataURL(canvasFor(trim(canvasFor(await loadImage(cut), 1024)), 700)) } finally { URL.revokeObjectURL(cut) }
  } finally { URL.revokeObjectURL(url) }
}

// ---------- Gemini tagging ----------
const SUBS = CATEGORIES.flatMap((c) => c.subs.map((s) => `${c.id}/${s}`))
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    name: { type: 'STRING', description: 'Short casual name, 2 to 4 words, lowercase, e.g. "black baby tee"' },
    type: { type: 'STRING', enum: SUBS, description: 'category/type' },
    color: { type: 'STRING', enum: COLORS.map((c) => c.name) },
    pattern: { type: 'STRING', enum: PATTERNS },
    season: { type: 'STRING', enum: SEASONS },
  },
  required: ['name', 'type', 'color', 'pattern', 'season'],
}
const PROMPT = `You tag clothing photos for a personal wardrobe app. Look at the single main garment or accessory in the photo and pick:
- type: one of ${SUBS.join(', ')}. Sweaters, hoodies and knits are tops/sweaters. Coats, blazers and outer layers are jackets/jackets. Rings, necklaces, earrings, belts and hats are accessories/jewelry unless it is a scarf. Any footwear is shoes/shoes.
- color: the dominant colour from the list ("multi" only if no single colour dominates; blue jeans are "denim").
- pattern, season: from the lists.
- name: short and casual.`

export async function tagPhoto(dataUrl) {
  const key = getGeminiKey()
  if (!key) throw new Error('Add your Gemini key in Settings to turn on auto-tagging.')
  const [meta, b64] = dataUrl.split(',')
  const mime = meta.slice(5, meta.indexOf(';'))
  const body = {
    contents: [{ role: 'user', parts: [{ text: PROMPT }, { inline_data: { mime_type: mime, data: b64 } }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.2 },
  }
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(getGeminiModel())}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    let msg = `Gemini error ${res.status}`
    try { msg = (await res.json()).error?.message || msg } catch { /* ignore */ }
    if (res.status === 400 && /API key/i.test(msg)) msg = 'Gemini says the key is not valid. Check it in Settings.'
    throw new Error(msg)
  }
  const json = await res.json()
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '{}'
  const t = JSON.parse(text)
  const [cat, sub] = String(t.type || '').split('/')
  const c = CATEGORIES.find((x) => x.id === cat)
  return {
    name: String(t.name || '').slice(0, 40),
    cat: c ? c.id : 'tops',
    sub: c && c.subs.includes(sub) ? sub : (c || CATEGORIES[0]).subs[0],
    color: COLORS.some((x) => x.name === t.color) ? t.color : 'black',
    pattern: PATTERNS.includes(t.pattern) ? t.pattern : 'solid',
    season: SEASONS.includes(t.season) ? t.season : 'all year',
  }
}

// Quick key check from Settings.
export async function testGeminiKey() {
  const key = getGeminiKey()
  if (!key) throw new Error('No key saved yet.')
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(getGeminiModel())}`, { headers: { 'x-goog-api-key': key } })
  if (!res.ok) {
    let msg = `Error ${res.status}`
    try { msg = (await res.json()).error?.message || msg } catch { /* ignore */ }
    throw new Error(msg)
  }
  return true
}

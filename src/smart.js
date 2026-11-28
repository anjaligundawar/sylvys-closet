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

// ---------- Gemini product shot ----------
// Redraws the piece as a clean store-style photo (flat lay or ghost mannequin), then the app cuts it out again.
const IMAGE_MODEL = 'sc-gemini-image-model'
export const getImageModel = () => store.get(IMAGE_MODEL) || 'gemini-2.5-flash-image'
const AUTO_STUDIO = 'sc-auto-studio'
export const getAutoStudio = () => store.get(AUTO_STUDIO) === 'on'
export const setAutoStudio = (on) => store.set(AUTO_STUDIO, on ? 'on' : '')

const STUDIO_PROMPT = `Recreate the single main clothing item or accessory in this photo as a professional e-commerce product photo, like on a clothing store website.
- Keep it exactly the same item: same colours, fabric, print, logos, text, stitching, buttons, cut and length. Do not invent or remove details.
- Show the whole item, nothing cropped, straight-on front view, laid out neatly and symmetrically, centred, filling most of the frame with a small margin. True-to-life colours.
- Tops, dresses and jackets: invisible ghost-mannequin style with natural 3D shape, sleeves relaxed. Jeans, pants, shorts and skirts: neat front view, as if on an invisible mannequin. Shoes: three-quarter side view, pair together. Bags and jewellery: clean front view.
- Smooth out wrinkles and creases, neat shape, even soft studio lighting, soft natural shading.
- Plain pure white background. No people, no hands, no hangers, no props, no text, no watermark.`

// Flatten any image (even a transparent cutout) onto white as a JPEG for Gemini.
async function flatJpeg(src, max = 1024) {
  const img = await loadImage(src)
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.9)
}

async function callImageModel(model, key, mime, b64) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data: b64 } }, { text: STUDIO_PROMPT }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '3:4' } },
    }),
  })
}

// Returns a trimmed, background-free product shot as a data URL.
export async function studioShot(src) {
  const key = getGeminiKey()
  if (!key) throw new Error('Add your Gemini key in Settings first.')
  const [meta, b64] = (await flatJpeg(src)).split(',')
  const mime = meta.slice(5, meta.indexOf(';'))
  let res = await callImageModel(getImageModel(), key, mime, b64)
  if (res.status === 400 || res.status === 404) {
    // Older models don't know imageConfig, or the saved model name is gone: try the plain request.
    const r2 = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(getImageModel())}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data: b64 } }, { text: STUDIO_PROMPT }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }),
    })
    if (r2.ok || res.status === 404) res = r2
  }
  if (!res.ok) {
    let msg = `Gemini error ${res.status}`
    try { msg = (await res.json()).error?.message || msg } catch { /* ignore */ }
    if (res.status === 429 || /quota|billing|limit: 0/i.test(msg)) msg = 'Your Gemini key has no image quota. Product shots need billing turned on for the key in Google AI Studio.'
    else if (/API key/i.test(msg)) msg = 'Gemini says the key is not valid. Check it in Settings.'
    throw new Error(msg)
  }
  const json = await res.json()
  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data)
  const data = part && (part.inlineData || part.inline_data)
  if (!data?.data) throw new Error('Gemini did not send back a picture. Try again.')
  const blob = await (await fetch(`data:${data.mimeType || data.mime_type || 'image/png'};base64,${data.data}`)).blob()
  if (bgRemovalAvailable()) {
    try { return await removeBg(blob) } catch { /* fall through to the white-background version */ }
  }
  const url = URL.createObjectURL(blob)
  try { return toDataURL(canvasFor(await loadImage(url), 700)) } finally { URL.revokeObjectURL(url) }
}

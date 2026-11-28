// Tiny IndexedDB wrapper. Everything lives on the phone; falls back to memory if IndexedDB is missing.
const DB_NAME = 'sylvys-closet'
const STORES = ['items', 'outfits', 'kv']
let dbp = null
const mem = { items: new Map(), outfits: new Map(), kv: new Map() }

function open() {
  if (dbp) return dbp
  dbp = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return dbp
}

function tx(db, store, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode)
    const r = fn(t.objectStore(store))
    t.oncomplete = () => resolve(r && r.result)
    t.onerror = () => reject(t.error)
  })
}

export async function getAll(store) {
  const db = await open()
  if (!db) return [...mem[store].values()]
  return tx(db, store, 'readonly', (s) => s.getAll())
}
export async function put(store, key, value) {
  const db = await open()
  if (!db) return void mem[store].set(key, value)
  return tx(db, store, 'readwrite', (s) => s.put(value, key))
}
export async function del(store, key) {
  const db = await open()
  if (!db) return void mem[store].delete(key)
  return tx(db, store, 'readwrite', (s) => s.delete(key))
}
export async function getKV(key) {
  const db = await open()
  if (!db) return mem.kv.get(key)
  return tx(db, 'kv', 'readonly', (s) => s.get(key))
}
export const setKV = (key, value) => put('kv', key, value)

// Ask the browser not to evict our data.
export function persist() {
  try { navigator.storage?.persist?.() } catch { /* ignore */ }
}

// Shrink a picked photo so the closet stays light. Keeps transparency (PNG/WebP).
export function fileToImage(file, max = 700) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      let out = c.toDataURL('image/webp', 0.85)
      if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/png')
      resolve(out)
    }
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e) }
    img.src = url
  })
}

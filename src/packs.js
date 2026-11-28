// Closet packs: ready-made pieces (photo + tags) that Claude prepares.
const BLANK = { name: '', cat: 'tops', sub: 'tanks', color: 'black', pattern: 'solid', season: 'all year', fav: false }

// Adds the pieces in a pack. Pack ids are prefixed so importing again updates instead of doubling.
export function importPack(pack, saveItem) {
  const list = Array.isArray(pack) ? pack : pack?.items
  if (!Array.isArray(list)) throw new Error('That file is not a closet pack.')
  let n = 0
  for (const it of list) {
    if (!it || typeof it.img !== 'string' || !it.img.startsWith('data:image/')) continue
    saveItem({ ...BLANK, ...it, id: it.id ? 'pk-' + String(it.id).replace(/^pk-/, '') : undefined, sample: false, needsReview: false })
    n++
  }
  return n
}

// Packs published with the app (packs/index.json) are added once, the first time the app sees them.
const DONE = 'sc-packs-done'
export async function pullNewPacks(saveItem) {
  let done = []
  try { done = JSON.parse(localStorage.getItem(DONE) || '[]') } catch { /* ignore */ }
  const res = await fetch('./packs/index.json?t=' + Date.now(), { cache: 'no-store' })
  if (!res.ok) return 0
  const { packs = [] } = await res.json()
  let added = 0
  for (const name of packs) {
    if (done.includes(name) || !/^[\w.-]+\.json$/.test(name)) continue
    const r = await fetch('./packs/' + name, { cache: 'no-store' })
    if (!r.ok) continue
    added += importPack(await r.json(), saveItem)
    done.push(name)
    localStorage.setItem(DONE, JSON.stringify(done))
  }
  return added
}

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import * as db from './db.js'
import { uid, todayKey, dateKey } from './data.js'
import { sampleItems } from './art.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [items, setItems] = useState([])
  const [outfits, setOutfits] = useState([])
  const [cal, setCal] = useState({}) // { 'YYYY-MM-DD': outfitId } one outfit per day

  useEffect(() => {
    (async () => {
      db.persist()
      let its = await db.getAll('items')
      const ofs = await db.getAll('outfits')
      const c = (await db.getKV('calendar')) || {}
      const seeded = await db.getKV('seeded')
      if (!seeded && its.length === 0) {
        its = sampleItems(uid)
        for (const it of its) await db.put('items', it.id, it)
        const { outfits: so, calendar: sc } = sampleOutfits(its)
        for (const o of so) { await db.put('outfits', o.id, o); ofs.push(o) }
        Object.assign(c, sc)
        await db.setKV('calendar', c)
        await db.setKV('seeded', true)
      }
      setItems(its)
      setOutfits(ofs)
      setCal(c)
      setReady(true)
    })()
  }, [])

  const saveItem = useCallback((it) => {
    const item = { ...it, id: it.id || uid(), createdAt: it.createdAt || Date.now() }
    setItems((xs) => (xs.some((x) => x.id === item.id) ? xs.map((x) => (x.id === item.id ? item : x)) : [item, ...xs]))
    db.put('items', item.id, item)
    return item
  }, [])

  const deleteItem = useCallback((id) => {
    setItems((xs) => xs.filter((x) => x.id !== id))
    db.del('items', id)
    // drop the piece from any outfit that used it
    setOutfits((os) => os.map((o) => {
      if (!Object.values(o.slots).includes(id)) return o
      const slots = Object.fromEntries(Object.entries(o.slots).filter(([, v]) => v !== id))
      const n = { ...o, slots }
      db.put('outfits', n.id, n)
      return n
    }))
  }, [])

  const saveOutfit = useCallback((o) => {
    const outfit = { ...o, id: o.id || uid(), createdAt: o.createdAt || Date.now() }
    setOutfits((os) => (os.some((x) => x.id === outfit.id) ? os.map((x) => (x.id === outfit.id ? outfit : x)) : [outfit, ...os]))
    db.put('outfits', outfit.id, outfit)
    return outfit
  }, [])

  const deleteOutfit = useCallback((id) => {
    setOutfits((os) => os.filter((x) => x.id !== id))
    db.del('outfits', id)
    setCal((c) => {
      const n = Object.fromEntries(Object.entries(c).filter(([, v]) => v !== id))
      db.setKV('calendar', n)
      return n
    })
  }, [])

  const setDay = useCallback((key, outfitId) => {
    setCal((c) => {
      const n = { ...c }
      if (outfitId) n[key] = outfitId
      else delete n[key]
      db.setKV('calendar', n)
      return n
    })
  }, [])

  const clearSamples = useCallback(() => {
    const gone = items.filter((i) => i.sample).map((i) => i.id)
    outfits.filter((o) => o.sample).forEach((o) => deleteOutfit(o.id))
    gone.forEach((id) => deleteItem(id))
  }, [items, outfits, deleteItem, deleteOutfit])

  // Wear history: a day on the calendar that is today or earlier counts as worn.
  const stats = useMemo(() => {
    const today = todayKey()
    const outfitWorn = {} // id -> sorted dates
    for (const [d, oid] of Object.entries(cal)) {
      if (d > today) continue
      ;(outfitWorn[oid] ||= []).push(d)
    }
    for (const k in outfitWorn) outfitWorn[k].sort().reverse()
    const itemWorn = {} // id -> {count, last}
    for (const o of outfits) {
      const ds = outfitWorn[o.id] || []
      for (const iid of new Set(Object.values(o.slots))) {
        const s = (itemWorn[iid] ||= { count: 0, last: '' })
        s.count += ds.length
        if (ds[0] && ds[0] > s.last) s.last = ds[0]
      }
    }
    const upcoming = {}
    for (const [d, oid] of Object.entries(cal)) if (d > today) (upcoming[oid] ||= []).push(d)
    return { outfitWorn, itemWorn, upcoming }
  }, [cal, outfits])

  // Replace everything with a cloud backup.
  const replaceAll = useCallback(async (snap) => {
    for (const it of items) await db.del('items', it.id)
    for (const o of outfits) await db.del('outfits', o.id)
    for (const it of snap.items || []) await db.put('items', it.id, it)
    for (const o of snap.outfits || []) await db.put('outfits', o.id, o)
    await db.setKV('calendar', snap.calendar || {})
    await db.setKV('seeded', true)
    setItems(snap.items || []); setOutfits(snap.outfits || []); setCal(snap.calendar || {})
  }, [items, outfits])

  const value = {
    ready, items, outfits, cal, stats,
    saveItem, deleteItem, saveOutfit, deleteOutfit, setDay, clearSamples, replaceAll,
    itemById: (id) => items.find((i) => i.id === id),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

function sampleOutfits(its) {
  const f = (name) => its.find((i) => i.name === name)?.id
  const mk = (name, fav, slots) => ({ id: uid(), name, fav, sample: true, createdAt: Date.now(),
    slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, f(v)]).filter(([, v]) => v)) })
  const outfits = [
    mk('OUTFIT-1', true, { outer: 'Yellow windbreaker', top: 'Oversized star tee', bottom: 'Black jorts', shoes: 'Chunky sneakers', bag: 'Black backpack' }),
    mk('OUTFIT-2', false, { outer: 'Leather jacket', top: 'Black lace corset', bottom: 'Plaid mini skirt', shoes: 'Platform boots', bag: 'Pink mini purse', acc1: 'Heart necklace' }),
    mk('OUTFIT-3', false, { top: 'Cream knit sweater', bottom: 'Baggy blue jeans', shoes: 'Chunky sneakers', acc1: 'Cyan scarf' }),
    mk('OUTFIT-4', true, { top: 'Pink baby tank', bottom: 'White shorts', shoes: 'Chunky sneakers', bag: 'Pink mini purse', acc1: 'Heart necklace' }),
    mk('OUTFIT-5', false, { top: 'Red long sleeve', bottom: 'Baggy blue jeans', shoes: 'Platform boots', bag: 'Black backpack' }),
    mk('OUTFIT-6', false, { outer: 'Yellow windbreaker', top: 'Striped button-up', bottom: 'Plaid mini skirt', shoes: 'Chunky sneakers', bag: 'Pink mini purse' }),
  ]
  const d = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return dateKey(t) }
  const calendar = { [d(-6)]: outfits[0].id, [d(-3)]: outfits[1].id, [d(-1)]: outfits[3].id, [d(2)]: outfits[2].id, [d(5)]: outfits[1].id }
  return { outfits, calendar }
}

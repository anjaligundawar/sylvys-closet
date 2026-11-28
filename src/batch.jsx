import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { useStore } from './store.jsx'
import { fileToImage } from './db.js'
import { removeBg, tagPhoto, photoForTagging, getGeminiKey, bgRemovalAvailable, studioShot, getAutoStudio } from './smart.js'

// Add many photos at once: each one is cut out, tagged and saved in turn, while you keep using the app.
const Ctx = createContext(null)
export const useBatch = () => useContext(Ctx)

export function BatchProvider({ children }) {
  const { saveItem } = useStore()
  const [state, setState] = useState(null) // { done, total, errors }
  const queue = useRef([])
  const running = useRef(false)

  const run = useCallback(async () => {
    if (running.current) return
    running.current = true
    while (queue.current.length) {
      const file = queue.current.shift()
      try {
        const original = await fileToImage(file)
        const [img, tags] = await Promise.all([
          bgRemovalAvailable() ? removeBg(file).catch(() => original) : original,
          getGeminiKey() ? photoForTagging(file).then(tagPhoto).catch(() => null) : null,
        ])
        const studio = getGeminiKey() && getAutoStudio() ? await studioShot(original).catch(() => null) : null
        saveItem({ name: '', cat: 'tops', sub: 'tanks', color: 'black', pattern: 'solid', season: 'all year', fav: false,
          ...(tags || {}), img: studio || img, orig: original, needsReview: true })
        setState((s) => ({ ...s, done: s.done + 1 }))
      } catch {
        setState((s) => ({ ...s, done: s.done + 1, errors: s.errors + 1 }))
      }
    }
    running.current = false
    setTimeout(() => setState((s) => (s && s.done >= s.total ? null : s)), 4000)
  }, [saveItem])

  const addMany = useCallback((files) => {
    const list = [...files]
    if (!list.length) return
    queue.current.push(...list)
    setState((s) => (s && s.done < s.total ? { ...s, total: s.total + list.length } : { done: 0, total: list.length, errors: 0 }))
    run()
  }, [run])

  return (
    <Ctx.Provider value={{ addMany, state }}>
      {children}
    </Ctx.Provider>
  )
}

export function BatchPill() {
  const { state } = useBatch()
  if (!state) return null
  const finished = state.done >= state.total
  return (
    <div className="batch-pill" role="status">
      {finished
        ? `Added ${state.total - state.errors} ${state.total - state.errors === 1 ? 'piece' : 'pieces'}${state.errors ? ` · ${state.errors} failed` : ''}. Check their tags in the closet.`
        : `Adding photo ${state.done + 1} of ${state.total}…`}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useStore } from './store.jsx'
import { pullNewPacks } from './packs.js'

// When the app opens, adds any new closet packs and shows a short note.
export default function PackAuto() {
  const { ready, saveItem } = useStore()
  const [note, setNote] = useState('')
  const ran = useRef(false)
  useEffect(() => {
    if (!ready || ran.current) return
    ran.current = true
    pullNewPacks(saveItem).then((n) => {
      if (n) { setNote(`${n} new ${n === 1 ? 'piece' : 'pieces'} added to your closet`); setTimeout(() => setNote(''), 5000) }
    }).catch(() => { /* offline: try next time */ })
  }, [ready, saveItem])
  return note ? <div className="batch-pill" role="status">{note}</div> : null
}

import { useEffect, useRef } from 'react'
import { useStore } from './store.jsx'
import { getCloudConfig, currentUser, backup } from './cloud.js'

// Quietly backs up 15 seconds after the last change, when signed in with auto backup on.
export default function CloudAuto() {
  const { ready, items, outfits, cal } = useStore()
  const first = useRef(true)
  useEffect(() => {
    if (!ready) return
    if (first.current) { first.current = false; return }
    const { url, anon, auto } = getCloudConfig()
    if (!url || !anon || !auto) return
    const t = setTimeout(async () => {
      try { if (await currentUser()) await backup({ items, outfits, calendar: cal }) } catch { /* try again next change */ }
    }, 15000)
    return () => clearTimeout(t)
  }, [ready, items, outfits, cal])
  return null
}

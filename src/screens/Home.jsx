import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { TopHeader, CategoryStrip, SearchBox, OutfitSlot } from '../archive.jsx'

export default function Home({ go }) {
  const { outfits, itemById, saveOutfit } = useStore()
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return outfits
    return outfits.filter((o) => [o.name, ...Object.values(o.slots).map((id) => itemById(id)?.name || '')]
      .join(' ').toLowerCase().includes(t))
  }, [outfits, q, itemById])

  return (
    <div className="page">
      <TopHeader right={
        <button className="gear-pill" onClick={go.settings} aria-label="Settings">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="#C8D7DC" stroke="#232225" strokeWidth="2" /><path d="M12 2.5 V5.5 M12 18.5 V21.5 M2.5 12 H5.5 M18.5 12 H21.5 M5.3 5.3 L7.4 7.4 M16.6 16.6 L18.7 18.7 M5.3 18.7 L7.4 16.6 M16.6 7.4 L18.7 5.3" stroke="#232225" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      } />
      <CategoryStrip value="" onPick={(id) => go.closet(id)} onAdd={() => go.closet('all', true)} />
      <SearchBox value={q} onChange={setQ} placeholder="Search outfits..." />
      <div className="grid-scroll">
        {list.length ? (
          <div className="outfit-grid">
            {list.map((o) => (
              <OutfitSlot key={o.id} outfit={o} onOpen={() => go.openFit(o.id)} onFav={() => saveOutfit({ ...o, fav: !o.fav })} />
            ))}
            <button className="outfit-slot new-slot" onClick={() => go.make()}>
              <i className="crop-mark crop-tl" /><i className="crop-mark crop-tr" /><i className="crop-mark crop-bl" /><i className="crop-mark crop-br" />
              <span className="new-plus">+</span>
              <div className="slot-footer"><span className="slot-label">New Outfit</span></div>
            </button>
          </div>
        ) : (
          <p className="empty-note">{q ? 'No outfits match that search.' : 'No outfits yet. Tap + New Outfit to build one.'}</p>
        )}
      </div>
    </div>
  )
}

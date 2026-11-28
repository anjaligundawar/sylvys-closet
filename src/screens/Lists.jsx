import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { PageTitle, SearchBox, OutfitSlot, ItemSlot, CategoryStrip, Pill } from '../archive.jsx'
import ItemSheet from './ItemSheet.jsx'

export function Outfits({ go }) {
  const { outfits, itemById, saveOutfit, stats } = useStore()
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return outfits
    return outfits.filter((o) => [o.name, ...Object.values(o.slots).map((id) => itemById(id)?.name || '')]
      .join(' ').toLowerCase().includes(t))
  }, [outfits, q, itemById])
  return (
    <div className="page">
      <PageTitle kicker="Saved Outfits Archive" title="Outfits" right={<Pill className="add-pill" onClick={() => go.make()}>+ New</Pill>} />
      <SearchBox value={q} onChange={setQ} placeholder="Search outfits..." />
      <div className="grid-scroll">
        {list.length ? (
          <div className="outfit-grid">
            {list.map((o) => {
              const n = (stats.outfitWorn[o.id] || []).length
              return (
                <OutfitSlot key={o.id} outfit={o} badge={n ? `${n}× worn` : null} onOpen={() => go.openFit(o.id)}
                  onSchedule={() => go.openFit(o.id, true)} onFav={() => saveOutfit({ ...o, fav: !o.fav })} />
              )
            })}
          </div>
        ) : <p className="empty-note">{q ? 'No outfits match that search.' : 'No outfits yet. Tap + New to build one.'}</p>}
      </div>
    </div>
  )
}

export function Favorites({ go }) {
  const { outfits, items, saveItem, saveOutfit } = useStore()
  const [tab, setTab] = useState('fits')
  const [cat, setCat] = useState('all')
  const [edit, setEdit] = useState(null)
  const favFits = outfits.filter((o) => o.fav)
  const favItems = items.filter((i) => i.fav && (cat === 'all' || i.cat === cat))
  return (
    <div className="page">
      <PageTitle kicker="Kept Close" title="Favorites" />
      <div className="seg">
        <Pill active={tab === 'fits'} onClick={() => setTab('fits')}>Outfits · {favFits.length}</Pill>
        <Pill active={tab === 'items'} onClick={() => setTab('items')}>Pieces · {items.filter((i) => i.fav).length}</Pill>
      </div>
      {tab === 'items' && <CategoryStrip value={cat} onPick={setCat} />}
      <div className="grid-scroll">
        {tab === 'fits' ? (favFits.length ? (
          <div className="outfit-grid">
            {favFits.map((o) => <OutfitSlot key={o.id} outfit={o} onOpen={() => go.openFit(o.id)} onFav={() => saveOutfit({ ...o, fav: !o.fav })} />)}
          </div>
        ) : <p className="empty-note">Tap the heart on an outfit to keep it here.</p>) : (favItems.length ? (
          <div className="outfit-grid">
            {favItems.map((i) => <ItemSlot key={i.id} item={i} onOpen={() => setEdit(i)} onFav={() => saveItem({ ...i, fav: !i.fav })} />)}
          </div>
        ) : <p className="empty-note">Heart a piece in your closet to see it here.</p>)}
      </div>
      <ItemSheet open={!!edit} item={edit} onClose={() => setEdit(null)} />
    </div>
  )
}

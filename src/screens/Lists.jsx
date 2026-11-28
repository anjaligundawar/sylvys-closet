import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { Icon, Logo, OutfitCard, ItemCard, Empty } from '../ui.jsx'
import { CategoryRow } from './Closet.jsx'
import ItemSheet from './ItemSheet.jsx'

function useOutfitSearch(list, q) {
  const { itemById } = useStore()
  return useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return list
    return list.filter((o) => [o.name, ...Object.values(o.slots).map((id) => itemById(id)?.name || '')]
      .join(' ').toLowerCase().includes(t))
  }, [list, q, itemById])
}

function FitGrid({ list, go, withSchedule }) {
  const { saveOutfit } = useStore()
  return (
    <div className="grid">
      {list.map((o) => (
        <OutfitCard key={o.id} outfit={o} onOpen={() => go.openFit(o.id)}
          onSchedule={withSchedule ? () => go.openFit(o.id, true) : null}
          onFav={() => saveOutfit({ ...o, fav: !o.fav })} />
      ))}
    </div>
  )
}

export function Home({ go }) {
  const { outfits } = useStore()
  const [q, setQ] = useState('')
  const list = useOutfitSearch(outfits, q)
  const makeTile = (
    <button className="cat-tile add" onClick={() => go.make()}>
      <span className="cat-pic"><Icon name="plus" size={34} /></span>
      <span className="cat-name">Make fit</span>
      <span className="cat-jp">コーデ</span>
    </button>
  )
  return (
    <div className="screen">
      <header className="home-head"><Logo /><button className="icon-btn" onClick={go.settings} aria-label="Settings"><Icon name="gear" /></button></header>
      <CategoryRow value="" onChange={(id) => go.closet(id)} lead={makeTile} />
      <label className="search"><Icon name="search" size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search outfits" />
      </label>
      <h2 className="section-sticker">My fits <small>マイコーデ</small></h2>
      {list.length ? <FitGrid list={list} go={go} /> : (
        <Empty title={q ? 'No match' : 'No fits yet'} jp="コーデなし">
          {q ? 'Try another word.' : 'Tap Make fit to build your first outfit from your closet.'}
        </Empty>
      )}
    </div>
  )
}

export function Outfits({ go }) {
  const { outfits } = useStore()
  const [q, setQ] = useState('')
  const list = useOutfitSearch(outfits, q)
  return (
    <div className="screen">
      <header className="top-bar">
        <span />
        <h1 className="screen-title">Outfits<small>コーデ</small></h1>
        <button className="icon-btn" onClick={() => go.make()} aria-label="Make a new outfit"><Icon name="plus" /></button>
      </header>
      <label className="search"><Icon name="search" size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search outfits" />
      </label>
      {list.length ? <FitGrid list={list} go={go} withSchedule /> : (
        <Empty title="No fits yet" jp="コーデなし">Make an outfit and it shows up here, ready to schedule.</Empty>
      )}
    </div>
  )
}

export function Favorites({ go }) {
  const { outfits, items, saveItem } = useStore()
  const [cat, setCat] = useState('all')
  const [edit, setEdit] = useState(null)
  const favFits = outfits.filter((o) => o.fav)
  const favItems = items.filter((i) => i.fav && (cat === 'all' || i.cat === cat))
  return (
    <div className="screen">
      <header className="top-bar"><span /><h1 className="screen-title">Favorites<small>お気に入り</small></h1><span /></header>
      <h2 className="section-sticker">Fave fits <small>コーデ</small></h2>
      {favFits.length ? <FitGrid list={favFits} go={go} /> : <Empty title="No fave fits" jp="まだ">Tap the heart on an outfit to keep it here.</Empty>}
      <h2 className="section-sticker">Fave pieces <small>アイテム</small></h2>
      <CategoryRow value={cat} onChange={setCat} />
      {favItems.length ? (
        <div className="grid">
          {favItems.map((i) => <ItemCard key={i.id} item={i} onOpen={() => setEdit(i)} onFav={() => saveItem({ ...i, fav: !i.fav })} />)}
        </div>
      ) : <Empty title="No fave pieces" jp="まだ">Heart a piece in your closet to see it here.</Empty>}
      <ItemSheet open={!!edit} item={edit} onClose={() => setEdit(null)} />
    </div>
  )
}

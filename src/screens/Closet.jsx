import { useEffect, useMemo, useState } from 'react'
import { catById, colorRank } from '../data.js'
import { useStore } from '../store.jsx'
import { TopHeader, CategoryStrip, SearchBox, ItemSlot, BackPill } from '../archive.jsx'
import ItemSheet from './ItemSheet.jsx'

export const SORTS = [
  ['new', 'Newest'],
  ['color', 'Color'],
  ['least', 'Least Worn'],
  ['most', 'Most Worn'],
  ['recent', 'Recently Worn'],
  ['stale', 'Not Used Recently'],
]

export function sortItems(list, mode, stats) {
  const w = (i) => stats.itemWorn[i.id] || { count: 0, last: '' }
  const by = {
    new: (a, b) => b.createdAt - a.createdAt,
    color: (a, b) => colorRank(a.color) - colorRank(b.color) || a.name.localeCompare(b.name),
    least: (a, b) => w(a).count - w(b).count,
    most: (a, b) => w(b).count - w(a).count,
    recent: (a, b) => (w(b).last || '').localeCompare(w(a).last || ''),
    stale: (a, b) => (w(a).last || '').localeCompare(w(b).last || ''),
  }
  return [...list].sort(by[mode] || by.new)
}

export default function Closet({ cat, setCat, onBack, startAdding, onAdded }) {
  const { items, saveItem, stats } = useStore()
  const [sub, setSub] = useState('all')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const [edit, setEdit] = useState(null) // item | 'new' | null

  useEffect(() => { if (startAdding) { setEdit('new'); onAdded() } }, [startAdding, onAdded])

  const c = catById(cat)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return sortItems(items.filter((i) =>
      (cat === 'all' || i.cat === cat) && (sub === 'all' || i.sub === sub) &&
      (!t || [i.name, i.sub, i.color, i.pattern].join(' ').toLowerCase().includes(t))), sort, stats)
  }, [items, cat, sub, q, sort, stats])

  // Scrolling down tucks the filters away and shrinks the logo; back at the top they return.
  const [compact, setCompact] = useState(false)
  const onScroll = (e) => {
    const y = e.currentTarget.scrollTop
    if (!compact && y > 40) setCompact(true)
    else if (compact && y <= 2) setCompact(false)
  }

  const badge = (i) => {
    const s = stats.itemWorn[i.id]
    return s?.count ? `${s.count}× worn` : null
  }

  return (
    <div className={'page' + (compact ? ' compact' : '')}>
      <TopHeader kicker="" sub={c ? `THE CLOSET // ${c.name.toUpperCase()}` : 'THE CLOSET // ALL PIECES'}
        right={<span className="head-back"><BackPill onClick={onBack} label="Home" /></span>} />
      <div className="closet-tools" aria-hidden={compact}>
      <CategoryStrip value={cat} onPick={(id) => { setCat(id); setSub('all') }} onAdd={() => setEdit('new')} />
      {c && c.subs.length > 1 && (
        <div className="sub-strip">
          {['all', ...c.subs].map((s) => (
            <button key={s} className={'pill' + (sub === s ? ' active' : '')} onClick={() => setSub(s)}>{s}</button>
          ))}
        </div>
      )}
      <SearchBox value={q} onChange={setQ} placeholder="Search pieces..." />
      </div>
      <div className="grid-scroll with-sort" onScroll={onScroll}>
        {list.length ? (
          <div className="outfit-grid">
            {list.map((i) => (
              <ItemSlot key={i.id} item={i} badge={badge(i)} onOpen={() => setEdit(i)} onFav={() => saveItem({ ...i, fav: !i.fav })} />
            ))}
          </div>
        ) : (
          <p className="empty-note">{q ? 'No pieces match that search.' : 'Nothing here yet. Tap Add Item to photograph a piece.'}</p>
        )}
      </div>

      <div className="sort-bar" role="group" aria-label="Sort by">
        <span className="sort-label">Sort by</span>
        {SORTS.map(([id, label]) => (
          <button key={id} className={'pill' + (sort === id ? ' active' : '')} onClick={() => setSort(id)}>{label}</button>
        ))}
      </div>

      <ItemSheet open={!!edit} item={edit === 'new' ? null : edit} defaultCat={cat} onClose={() => setEdit(null)} />
    </div>
  )
}

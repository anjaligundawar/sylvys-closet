import { useMemo, useState } from 'react'
import { CATEGORIES, catById, colorRank } from '../data.js'
import { useStore } from '../store.jsx'
import { Icon, ItemCard, Sheet, Empty } from '../ui.jsx'
import ItemSheet from './ItemSheet.jsx'

export const SORTS = [
  ['new', 'Newest added'],
  ['color', 'Colour'],
  ['least', 'Least worn'],
  ['most', 'Most worn'],
  ['recent', 'Recently worn'],
  ['stale', 'Not used recently'],
]

export function sortItems(list, mode, stats) {
  const w = (i) => stats.itemWorn[i.id] || { count: 0, last: '' }
  const xs = [...list]
  const by = {
    new: (a, b) => b.createdAt - a.createdAt,
    color: (a, b) => colorRank(a.color) - colorRank(b.color) || a.name.localeCompare(b.name),
    least: (a, b) => w(a).count - w(b).count,
    most: (a, b) => w(b).count - w(a).count,
    recent: (a, b) => (w(b).last || '').localeCompare(w(a).last || ''),
    stale: (a, b) => (w(a).last || '').localeCompare(w(b).last || ''),
  }
  return xs.sort(by[mode] || by.new)
}

export function CategoryRow({ value, onChange, lead }) {
  const { items } = useStore()
  return (
    <div className="cat-row scroll-x">
      {lead}
      {[{ id: 'all', name: 'All', jp: 'ぜんぶ' }, ...CATEGORIES].map((c, i) => {
        const first = items.find((it) => c.id === 'all' || it.cat === c.id)
        return (
          <button key={c.id} className={'cat-tile t' + (i % 4) + (value === c.id ? ' on' : '')} onClick={() => onChange(c.id)}>
            <span className="cat-pic">{c.id === 'all' ? <Icon name="closet" size={44} /> : first ? <img src={first.img} alt="" /> : null}</span>
            <span className="cat-name">{c.name}</span>
            <span className="cat-jp">{c.jp}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function Closet({ cat, setCat, onBack }) {
  const { items, saveItem, stats } = useStore()
  const [sub, setSub] = useState('all')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const [sortOpen, setSortOpen] = useState(false)
  const [edit, setEdit] = useState(null) // item | 'new' | null

  const c = catById(cat)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return sortItems(items.filter((i) =>
      (cat === 'all' || i.cat === cat) && (sub === 'all' || i.sub === sub) &&
      (!t || [i.name, i.sub, i.color, i.pattern].join(' ').toLowerCase().includes(t))), sort, stats)
  }, [items, cat, sub, q, sort, stats])

  const addTile = (
    <button className="cat-tile add" onClick={() => setEdit('new')}>
      <span className="cat-pic"><Icon name="plus" size={34} /></span>
      <span className="cat-name">Add item</span>
      <span className="cat-jp">ついか</span>
    </button>
  )

  return (
    <div className="screen">
      <header className="top-bar">
        <button className="icon-btn" onClick={onBack} aria-label="Back to home"><Icon name="back" /></button>
        <h1 className="screen-title">Closet<small>クローゼット</small></h1>
        <span className="count-badge">{items.length}</span>
      </header>

      <CategoryRow value={cat} onChange={(id) => { setCat(id); setSub('all') }} lead={addTile} />

      {c && c.subs.length > 1 && (
        <div className="chips scroll-x sub-row">
          {['all', ...c.subs].map((s) => (
            <button key={s} className={'chip' + (sub === s ? ' on' : '')} onClick={() => setSub(s)}>{s}</button>
          ))}
        </div>
      )}

      <div className="tool-row">
        <label className="search"><Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pieces" />
        </label>
        <button className="sort-btn" onClick={() => setSortOpen(true)}><Icon name="sort" size={18} />
          <span>{SORTS.find((s) => s[0] === sort)[1]}</span></button>
      </div>

      {list.length ? (
        <div className="grid">
          {list.map((i) => (
            <ItemCard key={i.id} item={i} onOpen={() => setEdit(i)} onFav={() => saveItem({ ...i, fav: !i.fav })} />
          ))}
        </div>
      ) : (
        <Empty title="Nothing here" jp="からっぽ">
          {q ? 'No pieces match that search.' : 'Tap Add item to photograph your first piece.'}
        </Empty>
      )}

      <Sheet open={sortOpen} onClose={() => setSortOpen(false)} title="Sort by" jp="ならびかえ">
        <div className="sort-list">
          {SORTS.map(([id, label]) => (
            <button key={id} className={'sort-opt' + (sort === id ? ' on' : '')} onClick={() => { setSort(id); setSortOpen(false) }}>
              {label}{sort === id && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </Sheet>

      <ItemSheet open={!!edit} item={edit === 'new' ? null : edit} defaultCat={cat} onClose={() => setEdit(null)} />
    </div>
  )
}

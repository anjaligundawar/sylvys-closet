import { useMemo, useState } from 'react'
import { CATEGORIES } from '../data.js'
import { useStore } from '../store.jsx'
import { Icon, Collage, HeartBtn } from '../ui.jsx'

// Skater / spray-paint Home. Styles live in punk.css, scoped under .punk.
const CAT_COLORS = {
  all: '#7B3FE4', tops: '#FF1F8E', bottoms: '#2A6FD6', jackets: '#F28A1E',
  accessories: '#1E8C6E', shoes: '#E8352B', bags: '#3DB54A',
}
const BLOBS = [
  '58% 42% 55% 45% / 45% 55% 45% 55%',
  '40% 60% 45% 55% / 60% 40% 60% 40%',
  '65% 35% 50% 50% / 50% 60% 40% 50%',
  '45% 55% 62% 38% / 55% 45% 55% 45%',
]
const PANELS = ['#3EC6E0', '#FF1F8E', '#C8FF3D', '#7B3FE4', '#F28A1E', '#2E5BFF']
const TILTS = [-2.5, 2, -1.5, 3, -3, 1.5]

function ThrowUp() {
  return (
    <div className="throwup" aria-label="Sylvy's Closet">
      <span className="tu-1">SYLVY'S</span>
      <span className="tu-2">CLOSET</span>
      <svg className="drips" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M10 0 H290 V6 Q284 6 283 14 Q282 30 277 30 Q272 30 272 14 Q271 6 260 6 H215 Q209 6 209 20 Q209 38 203 38 Q197 38 197 20 Q197 6 190 6 H120 Q113 6 113 12 Q113 24 108 24 Q103 24 103 12 Q103 6 96 6 H52 Q45 6 45 18 Q45 34 39 34 Q33 34 33 18 Q33 6 26 6 H10 Z" />
      </svg>
      <span className="tag-jp">シルヴィのクローゼット</span>
    </div>
  )
}

function Doodles() {
  return (
    <div className="doodles" aria-hidden="true">
      <svg className="d-can" viewBox="0 0 40 80">
        <rect x="12" y="2" width="16" height="10" rx="3" fill="#F5F2EA" stroke="#111" strokeWidth="3" />
        <rect x="6" y="12" width="28" height="64" rx="8" fill="#FF1F8E" stroke="#111" strokeWidth="3" />
        <path d="M10 34 Q20 26 30 36 M10 50 Q22 44 30 52" fill="none" stroke="#111" strokeWidth="3" />
        <circle cx="14" cy="22" r="3" fill="#F5F2EA" />
      </svg>
      <svg className="d-x" viewBox="0 0 30 30"><path d="M5 5 L25 25 M25 5 L5 25" stroke="#F5E60A" strokeWidth="7" strokeLinecap="round" /></svg>
      <svg className="d-star" viewBox="0 0 40 40"><path d="M20 2 L25 14 L38 15 L28 24 L31 37 L20 30 L9 37 L12 24 L2 15 L15 14 Z" fill="#C8FF3D" stroke="#111" strokeWidth="3" strokeLinejoin="round" /></svg>
      <svg className="d-smile" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#F5E60A" stroke="#111" strokeWidth="3" /><path d="M12 14 l5 5 M17 14 l-5 5 M23 14 l5 5 M28 14 l-5 5" stroke="#111" strokeWidth="2.5" strokeLinecap="round" /><path d="M12 25 Q20 32 28 25" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" /></svg>
    </div>
  )
}

function FitSticker({ outfit, i, onOpen, onFav }) {
  const { stats } = useStore()
  const worn = (stats.outfitWorn[outfit.id] || []).length
  return (
    <div className="polaroid" style={{ '--tilt': TILTS[i % TILTS.length] + 'deg' }} role="button" tabIndex={0}
      onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <div className="pol-panel" style={{ '--panel': PANELS[i % PANELS.length] }}>
        <Collage slots={outfit.slots} small />
      </div>
      <div className="pol-foot">
        <span className="drip-tag">{outfit.name}</span>
        <span className="worn-tape">{worn ? `WORN ${worn}X` : 'NEW FIT'}</span>
      </div>
      <HeartBtn on={outfit.fav} onClick={onFav} />
    </div>
  )
}

export default function PunkHome({ go }) {
  const { outfits, items, itemById, saveOutfit } = useStore()
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return outfits
    return outfits.filter((o) => [o.name, ...Object.values(o.slots).map((id) => itemById(id)?.name || '')]
      .join(' ').toLowerCase().includes(t))
  }, [outfits, q, itemById])

  const cats = [{ id: 'all', name: 'All', jp: '全部' }, ...CATEGORIES]

  return (
    <div className="screen punk-home">
      <header className="punk-head">
        <ThrowUp />
        <button className="sticker-btn gear" onClick={go.settings} aria-label="Settings"><Icon name="gear" /></button>
        <Doodles />
      </header>

      <div className="blob-row scroll-x">
        <button className="blob make" style={{ '--c': '#C8FF3D', '--shape': BLOBS[1] }} onClick={() => go.make()}>
          <span className="blob-pic plus"><Icon name="plus" size={40} /></span>
          <span className="blob-jp">作る</span>
          <span className="blob-en">MAKE FIT</span>
        </button>
        {cats.map((c, i) => {
          const first = items.find((it) => c.id === 'all' || it.cat === c.id)
          return (
            <button key={c.id} className="blob" onClick={() => go.closet(c.id)}
              style={{ '--c': CAT_COLORS[c.id], '--shape': BLOBS[i % BLOBS.length], '--tilt': TILTS[(i + 2) % TILTS.length] + 'deg' }}>
              <span className="blob-pic">{first && <img src={first.img} alt="" />}</span>
              <span className="blob-jp">{c.jp}</span>
              <span className="blob-en">{c.name.toUpperCase()}</span>
            </button>
          )
        })}
      </div>

      <label className="cream-search"><Icon name="search" size={20} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="SEARCH FITS..." />
      </label>

      <h2 className="wild-title">My Fits<span className="jp-chip">マイコーデ</span></h2>

      {list.length ? (
        <div className="polaroid-grid">
          {list.map((o, i) => (
            <FitSticker key={o.id} outfit={o} i={i} onOpen={() => go.openFit(o.id)}
              onFav={() => saveOutfit({ ...o, fav: !o.fav })} />
          ))}
        </div>
      ) : (
        <div className="punk-empty">
          <span className="drip-tag big">{q ? 'No match' : 'No fits yet'}</span>
          <p>{q ? 'Try another word.' : 'Tap MAKE FIT to spray your first outfit.'}</p>
        </div>
      )}
    </div>
  )
}

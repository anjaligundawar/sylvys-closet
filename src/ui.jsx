import { useEffect, useState } from 'react'
import { LAYOUT, SLOTS } from './data.js'
import { useStore } from './store.jsx'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
const PATHS = {
  home: <path {...P} d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z" />,
  closet: <g {...P}><path d="M12 6 a2 2 0 1 1 2 -2" /><path d="M12 6 V8 L3 15 Q2 17 4 17 H20 Q22 17 21 15 L12 8" /></g>,
  fits: <g {...P}><path d="M8 4 L5 6 L3 11 L6 12 L7 10 V20 H17 V10 L18 12 L21 11 L19 6 L16 4 Q12 7 8 4 Z" /></g>,
  heart: <path {...P} d="M12 20 C4 14 3 10 5 7 C7 4 11 5 12 8 C13 5 17 4 19 7 C21 10 20 14 12 20 Z" />,
  cal: <g {...P}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10 H21 M8 3 V7 M16 3 V7" /></g>,
  plus: <path {...P} d="M12 5 V19 M5 12 H19" />,
  search: <g {...P}><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15 L20 20" /></g>,
  back: <path {...P} d="M15 5 L8 12 L15 19" />,
  x: <path {...P} d="M6 6 L18 18 M18 6 L6 18" />,
  sort: <path {...P} d="M7 4 V20 M3 16 L7 20 L11 16 M14 6 H21 M14 11 H19 M14 16 H17" />,
  gear: <g {...P}><circle cx="12" cy="12" r="3" /><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M5 5 L7 7 M17 17 L19 19 M5 19 L7 17 M17 7 L19 5" /></g>,
  check: <path {...P} d="M5 12 L10 17 L19 7" />,
  camera: <g {...P}><path d="M3 8 H7 L9 5 H15 L17 8 H21 V19 H3 Z" /><circle cx="12" cy="13" r="3.5" /></g>,
  trash: <path {...P} d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7" />,
  edit: <path {...P} d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" />,
}
export function Icon({ name, size = 22 }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{PATHS[name]}</svg>
}

export function Logo({ big }) {
  return (
    <div className={'logo' + (big ? ' big' : '')} aria-label="Sylvy's Closet">
      <span className="logo-1">SYLVY'S</span>
      <span className="logo-2">CLOSET</span>
      {big && <span className="logo-jp">シルヴィのクローゼット</span>}
    </div>
  )
}

export function Sheet({ open, onClose, title, children, tall }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className={'sheet' + (tall ? ' tall' : '')} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 className="sheet-title">{title}</h2>
          <button className="close-pill" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

export function HeartBtn({ on, onClick, label = 'Favorite' }) {
  return (
    <button className={'heart' + (on ? ' on' : '')} aria-pressed={!!on} aria-label={label}
      onClick={(e) => { e.stopPropagation(); onClick() }}>
      <Icon name="heart" size={18} />
    </button>
  )
}

// The layered outfit picture: jacket at the back, top + bottom in the middle, bag on top, shoes and accessories overlapping.
export function Collage({ slots, onSlot, small }) {
  const { itemById } = useStore()
  const filled = SLOTS.filter((s) => slots[s.id] && itemById(slots[s.id]))
  return (
    <div className={'collage' + (small ? ' small' : '')}>
      {filled.length === 0 && !small && <div className="collage-empty">Tap a slot on the left to add pieces</div>}
      {filled.map((s) => {
        const it = itemById(slots[s.id])
        const l = LAYOUT[s.id]
        const style = { left: l.left + '%', top: l.top + '%', width: l.width + '%', height: l.height + '%', zIndex: l.z }
        return onSlot
          ? <button key={s.id} className="layer" style={style} onClick={() => onSlot(s.id)} aria-label={it.name}><img src={it.img} alt="" /></button>
          : <img key={s.id} className="layer" style={style} src={it.img} alt="" />
      })}
    </div>
  )
}

export function OutfitCard({ outfit, onOpen, onSchedule, onFav }) {
  const { stats } = useStore()
  const worn = stats.outfitWorn[outfit.id] || []
  return (
    <div className="card fit-card" role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <Collage slots={outfit.slots} small />
      <div className="card-foot">
        <span className="card-name">{outfit.name}</span>
        <span className="card-meta">{worn.length ? `worn ${worn.length}×` : 'not worn yet'}</span>
      </div>
      {onSchedule && (
        <button className="mini-sticker cal-btn" aria-label="Schedule outfit" onClick={(e) => { e.stopPropagation(); onSchedule() }}>
          <Icon name="cal" size={16} />
        </button>
      )}
      {onFav && <HeartBtn on={outfit.fav} onClick={onFav} />}
    </div>
  )
}

export function ItemCard({ item, onOpen, onFav, picked }) {
  const { stats } = useStore()
  const s = stats.itemWorn[item.id]
  return (
    <div className={'card item-card' + (picked ? ' picked' : '')} role="button" tabIndex={0} onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <div className="item-img"><img src={item.img} alt="" loading="lazy" /></div>
      <div className="card-foot">
        <span className="card-name">{item.name}</span>
        <span className="card-meta">{item.sub}{s?.count ? ` · ${s.count}×` : ''}</span>
      </div>
      {item.sample && <span className="sample-tag">sample</span>}
      {onFav && <HeartBtn on={item.fav} onClick={onFav} />}
    </div>
  )
}

// Delete button that asks for a second tap instead of a popup.
export function ConfirmButton({ children, confirmText = 'Tap again to delete', onConfirm, className = '' }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])
  return (
    <button className={'btn danger ' + className} onClick={() => (armed ? onConfirm() : setArmed(true))}>
      {armed ? confirmText : children}
    </button>
  )
}

export function Empty({ title, jp, children }) {
  return (
    <div className="empty">
      <div className="empty-sticker">{title}<small>{jp}</small></div>
      <p>{children}</p>
    </div>
  )
}

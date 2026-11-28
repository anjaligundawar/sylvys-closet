// Archival blue lookbook design system: wordmark, paper grain, hand-inked icons, slots, nav.
import { useStore } from './store.jsx'
import { Collage } from './ui.jsx'
import { CatIcon, NavIcon, IconDefs } from './icons.jsx'
export { CatIcon }

const INK = '#232225'

export function PaperGrain() {
  return (<>
    <IconDefs />
    <svg id="paper-grain" width="100%" height="100%" aria-hidden="true">
      <filter id="cottonPaperFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#cottonPaperFilter)" />
    </svg>
  </>)
}

export function Wordmark({ big }) {
  return (
    <div className={'wordmark-wrap' + (big ? ' big' : '')}>
      <svg viewBox="0 0 360 76" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sylvy's Closet">
        <path d="M12,18 C28,4 54,18 66,42 C72,54 84,60 96,54" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M12,18 C28,4 54,18 66,42 C72,54 84,60 96,54" fill="none" stroke="#EDEAE2" strokeWidth="7.2" strokeLinecap="round" />
        <path d="M348,16 C332,4 306,18 294,42 C288,54 276,60 264,54" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M348,16 C332,4 306,18 294,42 C288,54 276,60 264,54" fill="none" stroke="#EDEAE2" strokeWidth="7.2" strokeLinecap="round" />
        <path className="wisp w1" d="M62,24 C74,17 92,19 98,25 C103,30 92,33 78,31 C65,29 55,28 62,24 Z" fill="#C8D7DC" stroke={INK} strokeWidth="1.5" />
        <path className="wisp w2" d="M214,34 C232,27 264,26 284,33 C296,37 294,43 279,42 C264,41 254,37 238,39 C222,41 205,38 214,34 Z" fill="#C8D7DC" stroke={INK} strokeWidth="1.5" />
        <path className="wisp w3" d="M122,39 C132,35 148,36 151,41 C154,45 141,46 131,44 C121,42 116,41 122,39 Z" fill="#C8D7DC" stroke={INK} strokeWidth="1.4" />
        <text x="180" y="51" textAnchor="middle" fontFamily="'Instrument Serif', serif" fontStyle="italic" fontWeight="700"
          fontSize="42" letterSpacing="0.5" fill="#EDEAE2" stroke={INK} strokeWidth="4.2" paintOrder="stroke fill">Sylvy’s Closet</text>
      </svg>
    </div>
  )
}

export function TopHeader({ kicker = 'FW 2026 ARCHIVE LOOKBOOK', sub = 'STYLING ARCHIVE // VOL. 02', right }) {
  return (
    <header className="top-header">
      {kicker && <div className="editorial-kicker">{kicker}</div>}
      <Wordmark />
      <div className="editorial-sub">{sub}</div>
      {right}
    </header>
  )
}

export function BottomNav({ route, onNav }) {
  const tabs = [['home', 'Home'], ['fits', 'Outfits'], ['faves', 'Favs'], ['calendar', 'Plan']]
  const iconFor = { home: 'home', fits: 'outfits', faves: 'favs', calendar: 'plan' }
  return (
    <nav className="bottom-nav-wrap" aria-label="Main">
      <svg className="asphalt-bg" viewBox="0 0 390 84" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30 C40 18 70 34 110 26 C150 18 175 30 215 24 C255 18 290 32 330 24 C355 19 375 22 390 26 V84 H0 Z" fill="#242327" />
        <path d="M30 70 H70 M110 70 H150 M190 70 H230 M270 70 H310 M350 70 H380" stroke="rgba(237,234,226,0.45)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {tabs.map(([id, label]) => (
        <button key={id} className={'nav-sticker' + (route === id ? ' active' : '')} aria-current={route === id ? 'page' : undefined} onClick={() => onNav(id)}>
          <NavIcon name={iconFor[id]} />
          <span className="nav-label">{label}</span>
        </button>
      ))}
    </nav>
  )
}

export function Heart({ on, onClick }) {
  return (
    <button className={'fav-btn' + (on ? ' on' : '')} aria-pressed={!!on} aria-label="Favorite"
      onClick={(e) => { e.stopPropagation(); onClick() }}>
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M12 20.5 C4 14.5 2.5 10 4.5 6.8 C6.5 3.8 10.5 4.5 12 7.5 C13.5 4.5 17.5 3.8 19.5 6.8 C21.5 10 20 14.5 12 20.5 Z"
          fill={on ? '#B83B3B' : 'none'} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

export function Crops() {
  return <><i className="crop-mark crop-tl" /><i className="crop-mark crop-tr" /><i className="crop-mark crop-bl" /><i className="crop-mark crop-br" /></>
}

// Translucent oatmeal photo slot. Shows an outfit collage, or a garment photo.
export function PhotoSlot({ label, children, fav, onFav, onOpen, onSchedule, picked, badge }) {
  return (
    <div className={'outfit-slot' + (picked ? ' picked' : '')} role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <Crops />
      <div className="slot-media">{children}</div>
      {onFav && <Heart on={fav} onClick={onFav} />}
      {onSchedule && (
        <button className="sched-btn" aria-label="Schedule outfit" onClick={(e) => { e.stopPropagation(); onSchedule() }}>
          <NavIcon name="plan" />
        </button>
      )}
      {badge && <span className="slot-badge">{badge}</span>}
      <div className="slot-footer"><span className="slot-label">{label}</span></div>
    </div>
  )
}

export function OutfitSlot({ outfit, onOpen, onFav, onSchedule, badge }) {
  return (
    <PhotoSlot label={outfit.name} fav={outfit.fav} onFav={onFav} onOpen={onOpen} onSchedule={onSchedule} badge={badge}>
      <Collage slots={outfit.slots} small />
    </PhotoSlot>
  )
}

export function ItemSlot({ item, onOpen, onFav, picked, badge }) {
  return (
    <PhotoSlot label={item.name || item.sub} fav={item.fav} onFav={onFav} onOpen={onOpen} picked={picked} badge={item.needsReview ? 'check tags' : badge}>
      <img className={'slot-photo' + (item.img.startsWith('data:image/svg') ? ' art' : '')} src={item.img} alt="" loading="lazy" />
    </PhotoSlot>
  )
}

export function CategoryStrip({ value, onPick, onAdd, addLabel = 'Add Item' }) {
  const { items } = useStore()
  const cats = [['all', 'All'], ['tops', 'Tops'], ['bottoms', 'Bottoms'], ['jackets', 'Jackets'], ['shoes', 'Shoes'], ['bags', 'Bags'], ['accessories', 'Accs']]
  return (
    <div className="category-strip">
      {onAdd && (
        <button className="cat-card add-btn" onClick={onAdd}>
          <CatIcon name="add" /><span className="cat-label">{addLabel}</span>
        </button>
      )}
      {cats.map(([id, label]) => (
        <button key={id} className={'cat-card' + (value === id ? ' active' : '')} onClick={() => onPick(id)}>
          <CatIcon name={id} />
          <span className="cat-label">{label}{id !== 'all' && <sup>{items.filter((i) => i.cat === id).length}</sup>}</span>
        </button>
      ))}
    </div>
  )
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search-wrap">
      <label className="search-box">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke={INK} strokeWidth="2.2" /><path d="M15 15 L20 20" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /></svg>
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      </label>
    </div>
  )
}

export function BackPill({ onClick, label = 'Back' }) {
  return (
    <button className="back-pill" onClick={onClick}>
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {label}
    </button>
  )
}

// Header for secondary pages: kicker, big serif title, optional back pill and right-side action.
export function PageTitle({ kicker, title, onBack, right }) {
  return (
    <header className="page-head">
      <div className="page-head-row">
        <span className="head-side">{onBack && <BackPill onClick={onBack} />}</span>
        <div className="page-head-mid">
          {kicker && <div className="editorial-kicker">{kicker}</div>}
          <h1 className="page-title">{title}</h1>
        </div>
        <span className="head-side right">{right}</span>
      </div>
    </header>
  )
}

export function Pill({ children, onClick, active, className = '' }) {
  return <button className={'pill ' + className + (active ? ' active' : '')} onClick={onClick}>{children}</button>
}

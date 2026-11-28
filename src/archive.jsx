// Archival blue lookbook design system: wordmark, paper grain, hand-inked icons, slots, nav.
import { useStore } from './store.jsx'
import { Collage } from './ui.jsx'

const INK = '#232225'

export function PaperGrain() {
  return (
    <svg id="paper-grain" width="100%" height="100%" aria-hidden="true">
      <filter id="cottonPaperFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#cottonPaperFilter)" />
    </svg>
  )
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
      <div className="editorial-kicker">{kicker}</div>
      <Wordmark />
      <div className="editorial-sub">{sub}</div>
      {right}
    </header>
  )
}

// Hand-inked category icons, 34 × 32, ink outline with an ice-blue specular stroke.
const ic = { fill: '#EDEAE2', stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' }
const hi = { fill: 'none', stroke: '#C8D7DC', strokeWidth: 2.2, strokeLinecap: 'round' }
const CAT_ICONS = {
  add: <path d="M17 7 V25 M8 16 H26" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />,
  all: <g><path {...ic} fill="none" d="M17 9 a3 3 0 1 1 3 -3" /><path {...ic} d="M17 9 V11 L4 21 Q3 24 6 24 H28 Q31 24 30 21 L17 11 Z" fillOpacity=".0" /><path {...hi} d="M8 21 L15 15.5" /></g>,
  tops: <g><path {...ic} d="M11 5 L14 4 Q17 8 20 4 L23 5 L31 11 L27 16 L24 13 V28 H10 V13 L7 16 L3 11 Z" /><path {...hi} d="M12.5 15 V25" /></g>,
  bottoms: <g><path {...ic} d="M10 3 H24 L26 29 H19 L17 13 L15 29 H8 Z" /><path {...ic} fill="none" d="M10 7 H24" /><path {...hi} d="M11.5 10 L10.5 26" /></g>,
  jackets: <g><path {...ic} d="M11 4 L15 3 L17 7 L19 3 L23 4 L31 12 L30 27 L25 27 V14 V29 H9 V14 V27 H4 L3 12 Z" /><path {...ic} fill="none" d="M17 7 V29 M15 3 L13 10 L17 7 L21 10 L19 3" /><path {...hi} d="M11 13 V25" /></g>,
  accessories: <g><path fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="1.5 2.5" strokeLinecap="round" d="M5 4 Q17 26 29 4" /><path {...ic} d="M17 20 c-3-4-8 0-3.5 3.8 l3.5 3.2 3.5-3.2 c4.5-3.8-.5-7.8-3.5-3.8z" /><path {...hi} strokeWidth="1.6" d="M14.5 22 l1 -1" /></g>,
  shoes: <g><path {...ic} d="M3 22 L4 11 Q11 11 15 7 L19 8 Q22 15 31 17 Q33 19 32.5 22 Z" /><path {...ic} d="M3 22 H32.5 V26 H3 Z" fill="#C8D7DC" /><path {...hi} d="M6 15 Q10 14 13 12" /><path fill="none" stroke={INK} strokeWidth="1.4" d="M15 11 l2.5 2.5 M18 10 l2.5 2.5" /></g>,
  bags: <g><path fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" d="M11 12 Q17 0 23 12" /><path {...ic} d="M6 12 H28 L30 28 H4 Z" /><path {...hi} d="M8 15 L7 25" /><path fill="none" stroke={INK} strokeWidth="1.4" d="M6 17 H28" /></g>,
}
export function CatIcon({ name }) {
  return <svg className="cat-icon" viewBox="0 0 34 32" width="34" height="32" aria-hidden="true">{CAT_ICONS[name] || CAT_ICONS.all}</svg>
}

// 24 × 24 nav icons.
const n = { fill: 'none', stroke: INK, strokeWidth: 1.9, strokeLinejoin: 'round', strokeLinecap: 'round' }
const NAV_ICONS = {
  home: <g><path {...n} fill="#C8D7DC" d="M3.5 11 L12 3.8 L20.5 11 V20.5 H14.5 V14.5 H9.5 V20.5 H3.5 Z" /><path {...n} d="M2 12 L12 3 L22 12" /></g>,
  outfits: <g><path {...n} fill="#C8D7DC" d="M8 3.5 L5 5 L2.5 10 L5.5 11.5 L7 9.5 V20.5 H17 V9.5 L18.5 11.5 L21.5 10 L19 5 L16 3.5 Q12 7 8 3.5 Z" /><path {...n} stroke="#EDEAE2" strokeWidth="1.6" d="M9.5 12 V18" /></g>,
  favs: <path {...n} fill="#C8D7DC" d="M12 20.5 C4 14.5 2.5 10 4.5 6.8 C6.5 3.8 10.5 4.5 12 7.5 C13.5 4.5 17.5 3.8 19.5 6.8 C21.5 10 20 14.5 12 20.5 Z" />,
  plan: <g><rect {...n} fill="#C8D7DC" x="3" y="5" width="18" height="16" rx="2.5" /><path {...n} d="M3 10 H21 M8 3 V7 M16 3 V7" /><path {...n} d="M7.5 14 H10 M14 14 H16.5 M7.5 17.5 H10" /></g>,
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
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">{NAV_ICONS[iconFor[id]]}</svg>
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

function Crops() {
  return <><i className="crop-mark crop-tl" /><i className="crop-mark crop-tr" /><i className="crop-mark crop-bl" /><i className="crop-mark crop-br" /></>
}

// Translucent oatmeal photo slot. Shows an outfit collage, or a garment photo.
export function PhotoSlot({ label, children, fav, onFav, onOpen }) {
  return (
    <div className="outfit-slot" role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()}>
      <Crops />
      <div className="slot-media">{children}</div>
      {onFav && <Heart on={fav} onClick={onFav} />}
      <div className="slot-footer"><span className="slot-label">{label}</span></div>
    </div>
  )
}

export function OutfitSlot({ outfit, onOpen, onFav }) {
  return (
    <PhotoSlot label={outfit.name} fav={outfit.fav} onFav={onFav} onOpen={onOpen}>
      <Collage slots={outfit.slots} small />
    </PhotoSlot>
  )
}

export function ItemSlot({ item, onOpen, onFav }) {
  return (
    <PhotoSlot label={item.name} fav={item.fav} onFav={onFav} onOpen={onOpen}>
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

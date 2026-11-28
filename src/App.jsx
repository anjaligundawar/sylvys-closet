import { useEffect, useState } from 'react'
import { StoreProvider, useStore } from './store.jsx'
import { Icon, Logo, Sheet, ConfirmButton } from './ui.jsx'
import Closet from './screens/Closet.jsx'
import Maker from './screens/Maker.jsx'
import Calendar from './screens/Calendar.jsx'
import OutfitSheet from './screens/OutfitSheet.jsx'
import { Outfits, Favorites } from './screens/Lists.jsx'
import PunkHome from './screens/PunkHome.jsx'
import './punk.css'

const TABS = [
  ['home', 'Home', 'home'],
  ['closet', 'Closet', 'closet'],
  ['fits', 'Fits', 'fits'],
  ['faves', 'Faves', 'heart'],
  ['calendar', 'Plan', 'cal'],
]
const ROUTES = ['home', 'closet', 'fits', 'faves', 'calendar', 'make']
const readHash = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : 'home' }

function Splash({ onGo }) {
  useEffect(() => { const t = setTimeout(onGo, 2200); return () => clearTimeout(t) }, [onGo])
  return (
    <button className="splash" onClick={onGo} aria-label="Enter">
      <span className="splash-star s1">★</span><span className="splash-star s2">✦</span><span className="splash-star s3">★</span>
      <span className="tape">東京 · TOKYO · 渋谷 · SHIBUYA · 東京 · TOKYO</span>
      <Logo big />
      <span className="splash-go">styling outfits →</span>
    </button>
  )
}

function Shell() {
  const { ready, items, outfits, clearSamples } = useStore()
  const [route, setRoute] = useState(readHash)
  const [splash, setSplash] = useState(() => !sessionStorageGet('seen-splash'))
  const [closetCat, setClosetCat] = useState('all')
  const [editId, setEditId] = useState(null)
  const [fit, setFit] = useState(null) // { id, schedule }
  const [settings, setSettings] = useState(false)
  const [copied, setCopied] = useState('')

  useEffect(() => {
    const f = () => setRoute(readHash())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  // New skater look: only Home uses it until the rest is approved.
  const punk = route === 'home'
  useEffect(() => { document.documentElement.classList.toggle('punk-bg', punk && !splash) }, [punk, splash])
  const nav = (r) => { if (location.hash !== '#' + r) location.hash = r; setRoute(r); window.scrollTo(0, 0) }

  const go = {
    closet: (cat = 'all') => { setClosetCat(cat); nav('closet') },
    make: (id = null) => { setEditId(id); nav('make') },
    openFit: (id, schedule = false) => setFit({ id, schedule }),
    settings: () => setSettings(true),
  }

  if (splash) return <Splash onGo={() => { sessionStorageSet('seen-splash', '1'); setSplash(false) }} />
  if (!ready) return <div className="loading">Loading closet…</div>

  const samples = items.some((i) => i.sample) || outfits.some((o) => o.sample)
  const openFit = fit && outfits.find((o) => o.id === fit.id)

  async function copyBackup() {
    try {
      await navigator.clipboard.writeText(JSON.stringify({ items, outfits }))
      setCopied('Backup copied')
    } catch {
      setCopied('Copy was blocked here')
    }
  }

  return (
    <div className={'app' + (punk ? ' punk' : '')}>
      <main className="main">
        {route === 'home' && <PunkHome go={go} />}
        {route === 'closet' && <Closet cat={closetCat} setCat={setClosetCat} onBack={() => nav('home')} />}
        {route === 'make' && <Maker editId={editId} onDone={() => nav(editId ? 'fits' : 'home')} />}
        {route === 'fits' && <Outfits go={go} />}
        {route === 'faves' && <Favorites go={go} />}
        {route === 'calendar' && <Calendar go={go} />}
      </main>

      {route !== 'make' && (
        <nav className={'tabbar' + (punk ? ' punk-nav' : '')} aria-label="Main">
          {TABS.map(([id, label, icon]) => (
            <button key={id} className={'tab' + (route === id ? ' on' : '')} aria-current={route === id ? 'page' : undefined}
              onClick={() => (id === 'closet' ? go.closet('all') : nav(id))}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
      )}

      {openFit && (
        <OutfitSheet outfit={openFit} startScheduling={fit.schedule} onClose={() => setFit(null)}
          onEdit={() => { setFit(null); go.make(openFit.id) }} />
      )}

      <Sheet open={settings} onClose={() => { setSettings(false); setCopied('') }} title="Settings" jp="せってい">
        <div className="settings">
          <p className="hint">Your closet is saved on this phone. Add the app to your Home Screen so iOS keeps it safe. Cloud backup comes in the next update.</p>
          <p className="hint"><b>{items.length}</b> pieces · <b>{outfits.length}</b> outfits</p>
          {samples && (
            <ConfirmButton confirmText="Tap again to clear samples" onConfirm={() => { clearSamples(); setSettings(false) }}>
              <Icon name="trash" size={18} /> Clear sample pieces and fits
            </ConfirmButton>
          )}
          <button className="btn" onClick={copyBackup}>Copy backup (text)</button>
          {copied && <p className="hint">{copied}</p>}
        </div>
      </Sheet>
    </div>
  )
}

function sessionStorageGet(k) { try { return sessionStorage.getItem(k) } catch { return null } }
function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v) } catch { /* ignore */ } }

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}

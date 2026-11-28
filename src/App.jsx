import { useEffect, useState } from 'react'
import { StoreProvider, useStore } from './store.jsx'
import { Sheet, ConfirmButton } from './ui.jsx'
import Closet from './screens/Closet.jsx'
import Maker from './screens/Maker.jsx'
import Calendar from './screens/Calendar.jsx'
import OutfitSheet from './screens/OutfitSheet.jsx'
import { Outfits, Favorites } from './screens/Lists.jsx'
import Home from './screens/Home.jsx'
import { PaperGrain, BottomNav, Wordmark } from './archive.jsx'
import './archive.css'

const ROUTES = ['home', 'closet', 'fits', 'faves', 'calendar', 'make']
const readHash = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : 'home' }

function Splash({ onGo }) {
  return (
    <div className="splash">
      <svg className="splash-smoke" viewBox="0 0 390 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className="smoke s1" d="M30,170 C70,150 130,156 150,172 C166,186 132,194 96,190 C60,186 10,186 30,170 Z" />
        <path className="smoke s2" d="M230,230 C262,214 330,212 362,226 C382,236 372,248 340,246 C306,244 286,238 260,242 C232,246 206,240 230,230 Z" />
        <path className="smoke s3" d="M40,520 C64,508 112,508 128,518 C140,526 118,532 92,530 C64,528 22,530 40,520 Z" />
        <path className="smoke s1" d="M250,560 C276,546 330,548 350,560 C364,570 340,576 310,574 C280,572 228,574 250,560 Z" />
        <path className="smoke s2" d="M150,620 C170,612 204,612 216,620 C224,626 208,630 190,629 C170,628 138,628 150,620 Z" />
      </svg>
      <div className="splash-top">
        <div className="editorial-kicker">FW 2026 Archive Lookbook</div>
      </div>
      <div className="splash-mid">
        <Wordmark big />
        <div className="editorial-sub">Styling Archive // Vol. 02</div>
      </div>
      <button className="cta enter" onClick={onGo}>Enter Closet</button>
    </div>
  )
}

function Shell() {
  const { ready, items, outfits, clearSamples } = useStore()
  const [route, setRoute] = useState(readHash)
  const [splash, setSplash] = useState(() => !sessionStorageGet('seen-splash'))
  const [closetAdd, setClosetAdd] = useState(false)
  const [closetCat, setClosetCat] = useState('all')
  const [editId, setEditId] = useState(null)
  const [fit, setFit] = useState(null) // { id, schedule }
  const [settings, setSettings] = useState(false)
  const [copied, setCopied] = useState('')

  useEffect(() => {
    const f = () => { setFit(null); setRoute(readHash()) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  const nav = (r) => { setFit(null); if (location.hash !== '#' + r) location.hash = r; setRoute(r); window.scrollTo(0, 0) }

  const go = {
    closet: (cat = 'all', add = false) => { setClosetCat(cat); setClosetAdd(add); nav('closet') },
    make: (id = null) => { setEditId(id); nav('make') },
    openFit: (id, schedule = false) => setFit({ id, schedule }),
    settings: () => setSettings(true),
  }


  const clearAdd = () => setClosetAdd(false)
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
    <div id="phone-frame">
    <div id="app-shell">
      <PaperGrain />
      {splash ? <Splash onGo={() => { sessionStorageSet('seen-splash', '1'); setSplash(false) }} /> : !ready ? <div className="loading">Loading closet…</div> : (<>
      {route === 'home' && <Home go={go} />}
      {route === 'closet' && <Closet cat={closetCat} setCat={setClosetCat} onBack={() => nav('home')} startAdding={closetAdd} onAdded={clearAdd} />}
      {route === 'make' && <Maker editId={editId} onDone={() => nav(editId ? 'fits' : 'home')} />}
      {route === 'fits' && <Outfits go={go} />}
      {route === 'faves' && <Favorites go={go} />}
      {route === 'calendar' && <Calendar go={go} />}

      {route !== 'make' && <BottomNav route={route === 'closet' ? 'home' : route} onNav={(id) => nav(id)} />}

      {openFit && (
        <OutfitSheet outfit={openFit} startScheduling={fit.schedule} onClose={() => setFit(null)}
          onEdit={() => { setFit(null); go.make(openFit.id) }} />
      )}

      <Sheet open={settings} onClose={() => { setSettings(false); setCopied('') }} title="Settings">
        <div className="sheet-stack">
          <p className="sheet-note">Your closet is saved on this phone. Add the app to your Home Screen so iOS keeps it safe. Cloud backup comes in the next update.</p>
          <div className="stat-row"><span className="stat"><b>{items.length}</b> pieces</span><span className="stat"><b>{outfits.length}</b> outfits</span></div>
          {samples && (
            <ConfirmButton confirmText="Tap again to clear samples" onConfirm={() => { clearSamples(); setSettings(false) }}>
              Clear sample pieces and outfits
            </ConfirmButton>
          )}
          <button className="btn" onClick={copyBackup}>Copy backup (text)</button>
          {copied && <p className="sheet-note">{copied}</p>}
        </div>
      </Sheet>
      </>)}
    </div>
    </div>
  )
}

function sessionStorageGet(k) { try { return sessionStorage.getItem(k) } catch { return null } }
function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v) } catch { /* ignore */ } }

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}

import { useEffect, useRef, useState } from 'react'
import { CAL_COLS, dateKey, todayKey, prettyDate } from '../data.js'
import { useStore } from '../store.jsx'
import { Collage, Sheet } from '../ui.jsx'
import { PageTitle, OutfitSlot } from '../archive.jsx'

// Outfit planner: one outfit per day, CAL_COLS days per row.
export default function Calendar({ go }) {
  const { cal, outfits, setDay } = useStore()
  const now = new Date()
  const [ym, setYm] = useState([now.getFullYear(), now.getMonth()])
  const [day, setOpenDay] = useState(null)
  const [swap, setSwap] = useState(false)
  const todayRef = useRef(null)
  const today = todayKey()

  const [y, m] = ym
  const days = new Date(y, m + 1, 0).getDate()
  const keys = Array.from({ length: days }, (_, i) => dateKey(new Date(y, m, i + 1)))
  const monthName = new Date(y, m, 1).toLocaleDateString('en', { month: 'long' })
  const shift = (d) => setYm(([yy, mm]) => { const t = new Date(yy, mm + d, 1); return [t.getFullYear(), t.getMonth()] })
  const lead = CAL_COLS === 7 ? new Date(y, m, 1).getDay() : 0

  useEffect(() => { todayRef.current?.scrollIntoView({ block: 'center' }) }, [])

  const fitOn = (k) => outfits.find((o) => o.id === cal[k])
  const openDay = (k) => { setOpenDay(k); setSwap(!fitOn(k)) }
  const current = day && fitOn(day)
  const planned = keys.filter((k) => cal[k]).length

  return (
    <div className="page">
      <PageTitle kicker="Monthly Planner" title="Outfit Plan" />
      <div className="month-bar">
        <button className="month-arrow" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
        <div className="month-name">
          <span>{monthName}</span>
          <small>{y} · {planned} {planned === 1 ? 'look' : 'looks'} planned</small>
        </div>
        <button className="month-arrow" onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>
      <div className="grid-scroll">
        <div className="cal-grid" style={{ gridTemplateColumns: `repeat(${CAL_COLS}, minmax(0, 1fr))` }}>
          {Array.from({ length: lead }, (_, i) => <span key={'b' + i} />)}
          {keys.map((k, i) => {
            const o = fitOn(k)
            const wd = new Date(y, m, i + 1).toLocaleDateString('en', { weekday: 'short' })
            return (
              <button key={k} ref={k === today ? todayRef : null}
                className={'cal-day' + (k === today ? ' today' : '') + (o ? ' has' : '') + (k < today ? ' past' : '')}
                onClick={() => openDay(k)} aria-label={`${prettyDate(k)}${o ? ', ' + o.name : ', empty'}`}>
                <span className="cal-num">{i + 1}<small>{wd}</small></span>
                <span className="cal-thumb">{o ? <Collage slots={o.slots} small /> : <span className="cal-plus">+</span>}</span>
                {o && k <= today && <span className="worn-stamp">Worn</span>}
              </button>
            )
          })}
        </div>
      </div>

      <Sheet open={!!day} onClose={() => setOpenDay(null)} title={day ? prettyDate(day) : ''} tall>
        {current && !swap && (
          <div className="sheet-stack">
            <div className="stage detail"><Collage slots={current.slots} /></div>
            <p className="sheet-note center">{current.name} · {day <= today ? 'logged as worn' : 'planned'}</p>
            <div className="sheet-actions">
              <button className="btn danger" onClick={() => { setDay(day, null); setOpenDay(null) }}>Clear Day</button>
              <button className="btn" onClick={() => setSwap(true)}>Swap</button>
              <button className="btn primary" onClick={() => { const id = current.id; setOpenDay(null); go.openFit(id) }}>Open</button>
            </div>
          </div>
        )}
        {swap && (outfits.length ? (
          <>
            <p className="sheet-note">Pick one outfit for this day.</p>
            <div className="outfit-grid">
              {outfits.map((o) => <OutfitSlot key={o.id} outfit={o} onOpen={() => { setDay(day, o.id); setOpenDay(null) }} />)}
            </div>
          </>
        ) : <p className="sheet-note">Make an outfit first, then come back to plan it.</p>)}
      </Sheet>
    </div>
  )
}

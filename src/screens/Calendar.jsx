import { useEffect, useRef, useState } from 'react'
import { dateKey, todayKey, prettyDate } from '../data.js'
import { useStore } from '../store.jsx'
import { Icon, Collage, Sheet, OutfitCard, Empty } from '../ui.jsx'

const JP_MONTH = (m) => `${m + 1}月`

export default function Calendar({ go }) {
  const { cal, outfits, setDay } = useStore()
  const now = new Date()
  const [ym, setYm] = useState([now.getFullYear(), now.getMonth()])
  const [day, setDayOpen] = useState(null) // date key
  const [swap, setSwap] = useState(false)
  const todayRef = useRef(null)
  const today = todayKey()

  const [y, m] = ym
  const days = new Date(y, m + 1, 0).getDate()
  const keys = Array.from({ length: days }, (_, i) => dateKey(new Date(y, m, i + 1)))
  const monthName = new Date(y, m, 1).toLocaleDateString(undefined, { month: 'long' })
  const shift = (d) => setYm(([yy, mm]) => { const t = new Date(yy, mm + d, 1); return [t.getFullYear(), t.getMonth()] })

  useEffect(() => { todayRef.current?.scrollIntoView({ block: 'center' }) }, [])

  const fitOn = (k) => outfits.find((o) => o.id === cal[k])
  const openDay = (k) => { setDayOpen(k); setSwap(!fitOn(k)) }
  const current = day && fitOn(day)

  return (
    <div className="screen">
      <header className="top-bar"><span /><h1 className="screen-title">Outfit schedule<small>スケジュール</small></h1><span /></header>
      <div className="month-head">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month"><Icon name="back" /></button>
        <div className="month-name"><span>{monthName}</span><small>{y} · {JP_MONTH(m)}</small></div>
        <button className="icon-btn flip" onClick={() => shift(1)} aria-label="Next month"><Icon name="back" /></button>
      </div>

      <div className="cal-grid">
        {keys.map((k, i) => {
          const o = fitOn(k)
          const wd = new Date(y, m, i + 1).toLocaleDateString(undefined, { weekday: 'short' })
          return (
            <button key={k} ref={k === today ? todayRef : null}
              className={'cal-day' + (k === today ? ' today' : '') + (o ? ' has' : '') + (k < today ? ' past' : '')}
              onClick={() => openDay(k)} aria-label={`${prettyDate(k)}${o ? ', ' + o.name : ', empty'}`}>
              <span className="cal-num">{i + 1}<small>{wd}</small></span>
              {o ? <Collage slots={o.slots} small /> : <span className="cal-plus"><Icon name="plus" size={20} /></span>}
              {o && k <= today && <span className="worn-stamp">WORN</span>}
            </button>
          )
        })}
      </div>

      <Sheet open={!!day} onClose={() => setDayOpen(null)} title={day ? prettyDate(day) : ''} jp={day && day <= today ? 'きた日' : 'よてい'} tall>
        {current && !swap && (
          <div className="fit-detail">
            <div className="stage-frame detail-frame"><Collage slots={current.slots} /></div>
            <p className="hint center">{current.name}{day <= today ? ' · logged as worn' : ' · planned'}</p>
            <div className="sheet-actions">
              <button className="btn danger" onClick={() => { setDay(day, null); setDayOpen(null) }}><Icon name="trash" size={18} /> Clear day</button>
              <button className="btn" onClick={() => setSwap(true)}>Swap fit</button>
              <button className="btn primary" onClick={() => { const id = current.id; setDayOpen(null); go.openFit(id) }}>Open fit</button>
            </div>
          </div>
        )}
        {swap && (outfits.length ? (
          <>
            <p className="hint">Pick one outfit for this day.</p>
            <div className="grid">
              {outfits.map((o) => (
                <OutfitCard key={o.id} outfit={o} onOpen={() => { setDay(day, o.id); setDayOpen(null) }} />
              ))}
            </div>
          </>
        ) : <Empty title="No fits yet" jp="コーデなし">Make an outfit first, then come back to schedule it.</Empty>)}
      </Sheet>
    </div>
  )
}

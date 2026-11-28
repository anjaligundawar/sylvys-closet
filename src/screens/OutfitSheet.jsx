import { useEffect, useState } from 'react'
import { SLOTS, prettyDate, todayKey } from '../data.js'
import { useStore } from '../store.jsx'
import { Sheet, Collage, ConfirmButton } from '../ui.jsx'
import { Crops, Heart } from '../archive.jsx'

// Outfit detail: dated wear log, schedule, edit, delete.
export default function OutfitSheet({ outfit, startScheduling, onClose, onEdit }) {
  const { stats, cal, setDay, deleteOutfit, saveOutfit, itemById, outfits } = useStore()
  const [sched, setSched] = useState(false)
  const [date, setDate] = useState(todayKey())
  useEffect(() => { setSched(!!startScheduling); setDate(todayKey()) }, [outfit?.id, startScheduling])
  if (!outfit) return null

  const worn = stats.outfitWorn[outfit.id] || []
  const upcoming = [...(stats.upcoming[outfit.id] || [])].sort()
  const today = todayKey()
  const taken = cal[date] && cal[date] !== outfit.id ? outfits.find((o) => o.id === cal[date]) : null
  const pieces = SLOTS.map((s) => itemById(outfit.slots[s.id])).filter(Boolean)

  return (
    <Sheet open onClose={onClose} title={outfit.name} tall>
      <div className="sheet-stack">
        <div className="stage detail">
          <Crops />
          <Collage slots={outfit.slots} />
          <Heart on={outfit.fav} onClick={() => saveOutfit({ ...outfit, fav: !outfit.fav })} />
        </div>

        <div className="sheet-actions">
          <button className="btn primary" disabled={cal[today] === outfit.id} onClick={() => setDay(today, outfit.id)}>
            {cal[today] === outfit.id ? 'Wearing Today' : 'Wore It Today'}
          </button>
          <button className={'btn' + (sched ? ' pressed' : '')} onClick={() => setSched((v) => !v)}>Schedule</button>
        </div>

        {sched && (
          <div className="sched-box">
            <label className="field"><span>Pick a day</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value || todayKey())} />
            </label>
            {taken && <p className="sheet-note warn">{prettyDate(date)} already has {taken.name}. Saving swaps it for this one.</p>}
            <button className="btn primary" onClick={() => { setDay(date, outfit.id); setSched(false) }}>Plan for {prettyDate(date)}</button>
          </div>
        )}

        <h3 className="mini-head">Dates Worn</h3>
        {worn.length ? (
          <ul className="date-list">{worn.map((d) => (
            <li key={d}><span>{prettyDate(d)}</span><button className="link-btn" onClick={() => setDay(d, null)}>remove</button></li>
          ))}</ul>
        ) : <p className="sheet-note">Not worn yet. Tap Wore It Today, or plan it on a past day to log it.</p>}

        {upcoming.length > 0 && (<>
          <h3 className="mini-head">Coming Up</h3>
          <ul className="date-list">{upcoming.map((d) => (
            <li key={d}><span>{prettyDate(d)}</span><button className="link-btn" onClick={() => setDay(d, null)}>remove</button></li>
          ))}</ul>
        </>)}

        <h3 className="mini-head">Pieces</h3>
        <div className="piece-strip">
          {pieces.map((p) => <div key={p.id} className="piece"><img src={p.img} alt="" /><span>{p.name}</span></div>)}
        </div>

        <div className="sheet-actions">
          <ConfirmButton onConfirm={() => { deleteOutfit(outfit.id); onClose() }}>Delete</ConfirmButton>
          <button className="btn" onClick={onEdit}>Edit Look</button>
        </div>
      </div>
    </Sheet>
  )
}

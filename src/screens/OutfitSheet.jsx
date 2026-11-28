import { useEffect, useState } from 'react'
import { SLOTS, prettyDate, todayKey } from '../data.js'
import { useStore } from '../store.jsx'
import { Sheet, Collage, Icon, ConfirmButton, HeartBtn } from '../ui.jsx'

// Outfit detail: the dated wear log, schedule, edit, delete.
export default function OutfitSheet({ outfit, startScheduling, onClose, onEdit }) {
  const { stats, cal, setDay, deleteOutfit, saveOutfit, itemById, outfits } = useStore()
  const [sched, setSched] = useState(false)
  const [date, setDate] = useState(todayKey())
  useEffect(() => { setSched(!!startScheduling); setDate(todayKey()) }, [outfit?.id, startScheduling])
  if (!outfit) return null

  const worn = stats.outfitWorn[outfit.id] || []
  const upcoming = (stats.upcoming[outfit.id] || []).sort()
  const today = todayKey()
  const taken = cal[date] && cal[date] !== outfit.id ? outfits.find((o) => o.id === cal[date]) : null
  const pieces = SLOTS.map((s) => itemById(outfit.slots[s.id])).filter(Boolean)

  return (
    <Sheet open onClose={onClose} title={outfit.name} jp="コーデ" tall>
      <div className="fit-detail">
        <div className="stage-frame detail-frame">
          <Collage slots={outfit.slots} />
          <HeartBtn on={outfit.fav} onClick={() => saveOutfit({ ...outfit, fav: !outfit.fav })} />
        </div>

        <div className="sheet-actions">
          <button className="btn primary" disabled={cal[today] === outfit.id} onClick={() => setDay(today, outfit.id)}>
            <Icon name="check" size={18} /> {cal[today] === outfit.id ? 'Wearing today' : 'Wore it today'}
          </button>
          <button className="btn" onClick={() => setSched((v) => !v)}><Icon name="cal" size={18} /> Schedule</button>
        </div>

        {sched && (
          <div className="sched-box">
            <label className="field"><span>Pick a day</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value || todayKey())} />
            </label>
            {taken && <p className="hint warn">{prettyDate(date)} already has “{taken.name}”. Saving swaps it for this one.</p>}
            <button className="btn primary" onClick={() => { setDay(date, outfit.id); setSched(false) }}>
              Put it on {prettyDate(date)}
            </button>
          </div>
        )}

        <h3 className="mini-head">Dates worn <small>きた日</small></h3>
        {worn.length ? (
          <ul className="date-list">{worn.map((d) => (
            <li key={d}><span>{prettyDate(d)}</span>
              <button className="link-btn" onClick={() => setDay(d, null)} aria-label={`Remove ${d}`}>remove</button></li>
          ))}</ul>
        ) : <p className="hint">Not worn yet. Tap Wore it today, or schedule it for a past day to log it.</p>}

        {upcoming.length > 0 && (<>
          <h3 className="mini-head">Coming up <small>よてい</small></h3>
          <ul className="date-list">{upcoming.map((d) => (
            <li key={d}><span>{prettyDate(d)}</span>
              <button className="link-btn" onClick={() => setDay(d, null)}>remove</button></li>
          ))}</ul>
        </>)}

        <h3 className="mini-head">Pieces <small>アイテム</small></h3>
        <div className="piece-strip scroll-x">
          {pieces.map((p) => <div key={p.id} className="piece"><img src={p.img} alt="" /><span>{p.name}</span></div>)}
        </div>

        <div className="sheet-actions">
          <ConfirmButton onConfirm={() => { deleteOutfit(outfit.id); onClose() }}><Icon name="trash" size={18} /> Delete</ConfirmButton>
          <button className="btn" onClick={onEdit}><Icon name="edit" size={18} /> Edit fit</button>
        </div>
      </div>
    </Sheet>
  )
}

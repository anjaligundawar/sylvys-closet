import { useEffect, useState } from 'react'
import { SLOTS } from '../data.js'
import { useStore } from '../store.jsx'
import { Icon, Collage, Sheet, ItemCard, Empty } from '../ui.jsx'
import ItemSheet from './ItemSheet.jsx'

export default function Maker({ editId, onDone }) {
  const { outfits, items, saveOutfit, itemById } = useStore()
  const existing = outfits.find((o) => o.id === editId)
  const [slots, setSlots] = useState({})
  const [name, setName] = useState('')
  const [picking, setPicking] = useState(null) // slot id
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setSlots(existing ? { ...existing.slots } : {})
    setName(existing ? existing.name : `Fit ${String(outfits.length + 1).padStart(2, '0')}`)
    // only when switching which outfit we edit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId])

  const slot = SLOTS.find((s) => s.id === picking)
  const choices = slot ? items.filter(slot.pick) : []
  const count = Object.values(slots).filter(Boolean).length

  function choose(id) {
    setSlots((s) => ({ ...s, [picking]: s[picking] === id ? undefined : id }))
    setPicking(null)
  }
  function remove(id) {
    setSlots((s) => { const n = { ...s }; delete n[id]; return n })
  }
  function save() {
    const clean = Object.fromEntries(Object.entries(slots).filter(([, v]) => v))
    saveOutfit({ ...(existing || {}), name: name.trim() || 'Untitled fit', slots: clean, fav: existing?.fav || false })
    onDone()
  }

  return (
    <div className="screen maker">
      <header className="top-bar">
        <button className="icon-btn" onClick={onDone} aria-label="Back"><Icon name="back" /></button>
        <h1 className="screen-title">{existing ? 'Edit fit' : 'Make a fit'}<small>コーデ</small></h1>
        <span />
      </header>

      <div className="maker-body">
        <div className="rail" aria-label="Outfit pieces">
          <button className="rail-add" onClick={() => setAdding(true)} aria-label="Add a new piece to your closet">
            <Icon name="plus" size={22} />
          </button>
          {SLOTS.map((s) => {
            const it = itemById(slots[s.id])
            return (
              <div key={s.id} className="rail-slot">
                <button className={'rail-btn' + (it ? ' filled' : '')} onClick={() => setPicking(s.id)} aria-label={`Choose ${s.label}`}>
                  {it ? <img src={it.img} alt="" /> : <span>{s.jp}</span>}
                </button>
                {it && <button className="rail-x" onClick={() => remove(s.id)} aria-label={`Remove ${s.label}`}><Icon name="x" size={12} /></button>}
              </div>
            )
          })}
        </div>

        <div className="maker-stage">
          <div className="stage-frame">
            <Collage slots={slots} onSlot={setPicking} />
            <span className="stage-tag">{count} pieces</span>
          </div>
          <label className="field name-field"><span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <button className="btn primary save-fit" disabled={!count} onClick={save}>
            <Icon name="check" size={18} /> Save outfit
          </button>
        </div>
      </div>

      <Sheet open={!!slot} onClose={() => setPicking(null)} title={slot?.label || ''} jp={slot?.jp} tall>
        {choices.length ? (
          <div className="grid">
            {choices.map((i) => <ItemCard key={i.id} item={i} picked={slots[picking] === i.id} onOpen={() => choose(i.id)} />)}
          </div>
        ) : (
          <Empty title="None yet" jp="まだない">Add a piece in this category first with the + button.</Empty>
        )}
      </Sheet>
      <ItemSheet open={adding} item={null} defaultCat={slot?.cats[0] || 'tops'} onClose={() => setAdding(false)} />
    </div>
  )
}

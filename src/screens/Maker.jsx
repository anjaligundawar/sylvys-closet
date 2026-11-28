import { useEffect, useState } from 'react'
import { SLOTS } from '../data.js'
import { useStore } from '../store.jsx'
import { Collage, Sheet } from '../ui.jsx'
import { BackPill, Crops, ItemSlot, CatIcon } from '../archive.jsx'
import ItemSheet from './ItemSheet.jsx'

const SLOT_ICON = { outer: 'jackets', bottom: 'bottoms', top: 'tops', shoes: 'shoes', bag: 'bags', acc1: 'accessories', acc2: 'accessories' }

// Outfit builder: fixed layered collage (jacket back, top + bottom middle, bag on top, shoes and accessories overlapping).
export default function Maker({ editId, onDone }) {
  const { outfits, items, saveOutfit, itemById } = useStore()
  const existing = outfits.find((o) => o.id === editId)
  const [slots, setSlots] = useState({})
  const [name, setName] = useState('')
  const [picking, setPicking] = useState(null)
  const [adding, setAdding] = useState(false)
  const [armClear, setArmClear] = useState(false)

  useEffect(() => {
    setSlots(existing ? { ...existing.slots } : {})
    setName(existing ? existing.name : `OUTFIT-${outfits.length + 1}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId])

  const slot = SLOTS.find((s) => s.id === picking)
  const choices = slot ? items.filter(slot.pick) : []
  const count = Object.values(slots).filter(Boolean).length

  const choose = (id) => { setSlots((s) => ({ ...s, [picking]: s[picking] === id ? undefined : id })); setPicking(null) }
  const remove = (id) => setSlots((s) => { const n = { ...s }; delete n[id]; return n })
  function save() {
    const clean = Object.fromEntries(Object.entries(slots).filter(([, v]) => v))
    saveOutfit({ ...(existing || {}), name: name.trim() || `OUTFIT-${outfits.length + 1}`, slots: clean, fav: existing?.fav || false })
    onDone()
  }
  function clear() {
    if (armClear) { setSlots({}); setArmClear(false) } else { setArmClear(true); setTimeout(() => setArmClear(false), 2500) }
  }

  return (
    <div className="page builder">
      <div className="builder-top">
        <BackPill onClick={onDone} />
        <div className="builder-title">
          <div className="editorial-kicker">Outfit Builder</div>
          <h1 className="page-title small">{existing ? 'Edit Look' : 'New Look'}</h1>
        </div>
        <span className="builder-count">{count} pcs</span>
      </div>

      <div className="builder-body">
        <div className="tool-rail" aria-label="Outfit pieces">
          <button className="tool-btn add" onClick={() => setAdding(true)} aria-label="Add a new garment to the closet">
            <CatIcon name="add" />
          </button>
          {SLOTS.map((s) => {
            const it = itemById(slots[s.id])
            return (
              <div key={s.id} className="tool-slot">
                <button className={'tool-btn' + (it ? ' filled' : '')} onClick={() => setPicking(s.id)} aria-label={`Choose ${s.label}`}>
                  {it ? <img src={it.img} alt="" /> : <CatIcon name={SLOT_ICON[s.id]} />}
                </button>
                {it && <button className="tool-x" onClick={() => remove(s.id)} aria-label={`Remove ${s.label}`}>×</button>}
              </div>
            )
          })}
          <button className={'tool-btn clear' + (armClear ? ' armed' : '')} disabled={!count} onClick={clear}>
            {armClear ? 'Sure?' : 'Clear'}
          </button>
        </div>

        <div className="stage">
          <Crops />
          <Collage slots={slots} onSlot={setPicking} />
        </div>
      </div>

      <div className="builder-foot">
        <label className="name-field">
          <span>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="cta" disabled={!count} onClick={save}>Save Outfit</button>
      </div>

      <Sheet open={!!slot} onClose={() => setPicking(null)} title={slot ? `Pick ${slot.label}` : ''} tall>
        {choices.length ? (
          <div className="outfit-grid">
            {choices.map((i) => <ItemSlot key={i.id} item={i} picked={slots[picking] === i.id} onOpen={() => choose(i.id)} />)}
          </div>
        ) : <p className="sheet-note">No pieces in this category yet. Use + on the left to photograph one.</p>}
      </Sheet>
      <ItemSheet open={adding} item={null} defaultCat={slot?.cats[0] || 'tops'} onClose={() => setAdding(false)} />
    </div>
  )
}

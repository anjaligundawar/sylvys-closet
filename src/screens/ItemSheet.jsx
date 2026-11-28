import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, COLORS, PATTERNS, SEASONS, catById, prettyDate } from '../data.js'
import { fileToImage } from '../db.js'
import { removeBg, tagPhoto, photoForTagging, getGeminiKey, bgRemovalAvailable } from '../smart.js'
import { useStore } from '../store.jsx'
import { Sheet, ConfirmButton } from '../ui.jsx'
import { Crops, CatIcon } from '../archive.jsx'
import { useBatch } from '../batch.jsx'

const BLANK = { name: '', cat: 'tops', sub: 'tanks', color: 'black', pattern: 'solid', season: 'all year', img: '', fav: false }

// Add a new piece (item = null) or edit an existing one.
export default function ItemSheet({ open, item, defaultCat, onClose }) {
  const { saveItem, deleteItem, stats, outfits } = useStore()
  const [f, setF] = useState(BLANK)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({}) // { bg, tag }: 'working' | 'done' | error text
  const [orig, setOrig] = useState('') // original photo, to switch back from the cutout
  const fileRef = useRef(null)
  const manyRef = useRef(null)
  const { addMany } = useBatch()

  useEffect(() => {
    if (!open) return
    if (item) setF(item)
    else {
      const c = catById(defaultCat) || CATEGORIES[0]
      setF({ ...BLANK, cat: c.id, sub: c.subs[0] })
    }
    setStatus({}); setOrig('')
  }, [open, item, defaultCat])

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const cat = catById(f.cat)

  async function pick(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setBusy(true)
    let original
    try { original = await fileToImage(file); set('img', original); setOrig(original) } finally { setBusy(false) }
    const jobs = []
    if (bgRemovalAvailable()) {
      setStatus((x) => ({ ...x, bg: 'working' }))
      jobs.push(removeBg(file, (p) => setStatus((x) => ({ ...x, bg: p < 1 ? `Downloading cutout tool ${Math.round(p * 100)}%` : 'working' })))
        .then((cut) => { setF((x) => (x.img === original ? { ...x, img: cut } : x)); setStatus((x) => ({ ...x, bg: 'done' })) })
        .catch((err) => setStatus((x) => ({ ...x, bg: /fetch|network/i.test(err.message || '') ? 'Cutout needs internet the first time' : (err.message || 'Background removal failed') }))))
    }
    if (getGeminiKey()) {
      setStatus((x) => ({ ...x, tag: 'working' }))
      jobs.push(photoForTagging(file).then(tagPhoto)
        .then((t) => { setF((x) => ({ ...x, ...t, name: x.name || t.name })); setStatus((x) => ({ ...x, tag: 'done' })) })
        .catch((err) => setStatus((x) => ({ ...x, tag: /fetch|network/i.test(err.message || '') ? 'Gemini needs internet' : (err.message || 'Tagging failed') }))))
    }
    await Promise.all(jobs)
  }
  const label = (v, working, done) => (v === 'working' ? working : v === 'done' ? done : v)
  function save() {
    const { _cut, ...rest } = f // eslint-disable-line no-unused-vars
    saveItem({ ...rest, needsReview: false, name: f.name.trim() || `${f.color} ${f.sub}`, sample: f.sample && f.img === item?.img })
    onClose()
  }

  const s = item && stats.itemWorn[item.id]
  const inFits = item ? outfits.filter((o) => Object.values(o.slots).includes(item.id)).length : 0
  const isArt = f.img.startsWith('data:image/svg')

  return (
    <Sheet open={open} onClose={onClose} title={item ? 'Edit Piece' : 'Add Item'} tall>
      <div className="sheet-stack">
        <button className="photo-drop" onClick={() => fileRef.current?.click()} aria-label="Choose photo">
          <Crops />
          {f.img ? <img className={isArt ? 'art' : ''} src={f.img} alt="" /> : (
            <span className="photo-hint"><CatIcon name="add" />{busy ? 'Loading…' : 'Take or choose a photo'}</span>
          )}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        {!item && (
          <>
            <button className="link-btn light" onClick={() => manyRef.current?.click()}>Or add many photos at once</button>
            <input ref={manyRef} type="file" accept="image/*" multiple hidden
              onChange={(e) => { addMany(e.target.files); e.target.value = ''; onClose() }} />
          </>
        )}
        {(status.bg || status.tag) ? (
          <div className="status-row">
            {status.bg && <span className={'status ' + (status.bg === 'done' ? 'ok' : status.bg === 'working' || status.bg.startsWith('Downloading') ? 'busy' : 'err')}>
              {label(status.bg, 'Removing background…', 'Background removed')}</span>}
            {status.tag && <span className={'status ' + (status.tag === 'done' ? 'ok' : status.tag === 'working' ? 'busy' : 'err')}>
              {label(status.tag, 'Gemini is tagging…', 'Tagged by Gemini')}</span>}
            {status.bg === 'done' && orig && (
              <button className="link-btn light" onClick={() => setF((x) => ({ ...x, img: x.img === orig ? (x._cut || x.img) : orig, _cut: x.img === orig ? x._cut : x.img }))}>
                {f.img === orig ? 'Use cutout' : 'Use original photo'}
              </button>
            )}
          </div>
        ) : (
          <p className="sheet-note">Tip: one piece per photo on a plain background. The app cuts out the background{getGeminiKey() ? ' and Gemini fills in the details' : ''}{getGeminiKey() ? '' : '. Add your Gemini key in Settings to auto-fill the details'}.</p>
        )}

        {item && (
          <div className="stat-row">
            <span className="stat"><b>{s?.count || 0}×</b> worn</span>
            <span className="stat"><b>{s?.last ? prettyDate(s.last) : 'never'}</b> last worn</span>
            <span className="stat"><b>{inFits}</b> outfits</span>
          </div>
        )}

        <label className="field"><span>Name</span>
          <input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. black baby tee" />
        </label>

        <div className="field"><span>Category</span>
          <div className="pill-wrap">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={'pill' + (f.cat === c.id ? ' active' : '')}
                onClick={() => setF((x) => ({ ...x, cat: c.id, sub: c.subs[0] }))}>{c.name}</button>
            ))}
          </div>
        </div>
        {cat.subs.length > 1 && (
          <div className="field"><span>Type</span>
            <div className="pill-wrap">
              {cat.subs.map((x) => (
                <button key={x} className={'pill' + (f.sub === x ? ' active' : '')} onClick={() => set('sub', x)}>{x}</button>
              ))}
            </div>
          </div>
        )}

        <div className="field"><span>Color · {f.color}</span>
          <div className="swatches">
            {COLORS.map((c) => (
              <button key={c.name} className={'swatch' + (f.color === c.name ? ' on' : '')} style={{ background: c.hex }}
                aria-label={c.name} title={c.name} onClick={() => set('color', c.name)} />
            ))}
          </div>
        </div>

        <div className="field-row">
          <label className="field"><span>Pattern</span>
            <select value={f.pattern} onChange={(e) => set('pattern', e.target.value)}>
              {PATTERNS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="field"><span>Season</span>
            <select value={f.season} onChange={(e) => set('season', e.target.value)}>
              {SEASONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
        </div>

        <div className="sheet-actions">
          {item && <ConfirmButton onConfirm={() => { deleteItem(item.id); onClose() }}>Delete</ConfirmButton>}
          <button className="btn primary" disabled={!f.img || busy} onClick={save}>Save Piece</button>
        </div>
      </div>
    </Sheet>
  )
}

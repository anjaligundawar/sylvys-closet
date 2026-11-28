import { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import { Sheet, ConfirmButton } from '../ui.jsx'
import { getGeminiKey, setGeminiKey, testGeminiKey, bgRemovalAvailable, getAutoStudio, setAutoStudio } from '../smart.js'
import { getCloudConfig, setCloudConfig, currentUser, signIn, signUp, signOut, backup, restore } from '../cloud.js'

const when = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'never')

export default function SettingsSheet({ open, onClose }) {
  const { items, outfits, cal, clearSamples, replaceAll, saveItem } = useStore()
  const [packMsg, setPackMsg] = useState('')
  const [key, setKey] = useState('')
  const [keyMsg, setKeyMsg] = useState('')
  const [cfg, setCfg] = useState(getCloudConfig())
  const [draft, setDraft] = useState({ url: '', anon: '' }) // typed in, not saved until Connect
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setKey(''); setKeyMsg(''); setMsg(''); setCfg(getCloudConfig()); setDraft({ url: getCloudConfig().url, anon: getCloudConfig().anon })
    currentUser().then(setUser).catch(() => setUser(null))
  }, [open])

  const hasKey = !!getGeminiKey()
  const [autoStudio, setAuto] = useState(getAutoStudio())
  const samples = items.some((i) => i.sample) || outfits.some((o) => o.sample)
  const act = async (fn) => { setBusy(true); setMsg(''); try { await fn() } catch (e) { setMsg(e.message || String(e)) } finally { setBusy(false) } }

  // Import a pack of ready-made pieces (a .json file with photos and tags).
  async function importPack(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const pack = JSON.parse(await file.text())
      const list = Array.isArray(pack) ? pack : pack.items
      if (!Array.isArray(list)) throw new Error('That file is not a closet pack.')
      let n = 0
      for (const it of list) {
        if (!it || typeof it.img !== 'string' || !it.img.startsWith('data:image/')) continue
        saveItem({ name: '', cat: 'tops', sub: 'tanks', color: 'black', pattern: 'solid', season: 'all year', fav: false,
          ...it, id: it.id ? 'pk-' + String(it.id).replace(/^pk-/, '') : undefined, sample: false, needsReview: false })
        n++
      }
      setPackMsg(n ? `Added ${n} ${n === 1 ? 'piece' : 'pieces'} to your closet.` : 'No pieces found in that file.')
    } catch (err) { setPackMsg(err.message?.startsWith('That') ? err.message : 'Could not read that file.') }
  }

  async function saveKey() {
    setGeminiKey(key); setKey('')
    try { await testGeminiKey(); setKeyMsg('Key works. New photos will be tagged automatically.') } catch (e) { setKeyMsg('Saved, but Gemini said: ' + e.message) }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Settings" tall>
      <div className="sheet-stack">
        <div className="stat-row"><span className="stat"><b>{items.length}</b> pieces</span><span className="stat"><b>{outfits.length}</b> outfits</span></div>

        <section className="set-card">
          <h3 className="mini-head">Auto-tagging</h3>
          <p className="sheet-note">
            {hasKey ? 'Gemini key saved on this phone. ' : 'Paste your Gemini API key from aistudio.google.com/apikey. '}
            It stays on this phone and is only sent to Google.
          </p>
          <label className="field"><span>{hasKey ? 'Replace key' : 'Gemini API key'}</span>
            <input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder="AIza…" />
          </label>
          <div className="sheet-actions">
            {hasKey && <button className="btn danger" onClick={() => { setGeminiKey(''); setKeyMsg('Key removed.') }}>Remove</button>}
            <button className="btn primary" disabled={!key.trim()} onClick={saveKey}>Save Key</button>
          </div>
          {keyMsg && <p className="sheet-note strong">{keyMsg}</p>}
          {hasKey && (
            <label className="check-row">
              <input type="checkbox" checked={autoStudio} onChange={(e) => { setAutoStudio(e.target.checked); setAuto(e.target.checked) }} />
              Make a product shot for every new photo
            </label>
          )}
          <p className="sheet-note">Product shots: Gemini redraws the piece like a store photo, smoothed and evenly lit. You can always switch back to your original photo. Image generation may need billing turned on for your key.</p>
          <p className="sheet-note">Background removal {bgRemovalAvailable() ? 'runs on your phone. The first photo downloads the cutout tool (about 40 MB) once.' : 'works in the installed app, not in this preview.'}</p>
        </section>

        <section className="set-card">
          <h3 className="mini-head">Cloud backup</h3>
          {!cfg.url || !cfg.anon ? (
            <>
              <p className="sheet-note">Step 1: connect your Supabase project. Paste the Project URL and the publishable key (starts with sb_publishable_), then tap Connect.</p>
              <label className="field"><span>Project URL</span>
                <input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://xxxx.supabase.co" autoCapitalize="off" autoCorrect="off" />
              </label>
              <label className="field"><span>Publishable key</span>
                <input value={draft.anon} onChange={(e) => setDraft({ ...draft, anon: e.target.value })} placeholder="sb_publishable_..." autoCapitalize="off" autoCorrect="off" />
              </label>
              {draft.anon.trim().startsWith('sb_secret_') && <p className="sheet-note warn">That's the secret key. Use the publishable key instead, the secret one must never go in an app.</p>}
              {draft.url && !draft.url.trim().startsWith('https://') && <p className="sheet-note warn">The URL should start with https://</p>}
              <button className="btn primary" disabled={!draft.url.trim().startsWith('https://') || draft.anon.trim().length < 20 || draft.anon.trim().startsWith('sb_secret_')}
                onClick={() => { setCloudConfig(draft); setCfg(getCloudConfig()); setMsg('') }}>Connect</button>
            </>
          ) : !user ? (
            <>
              <p className="sheet-note">Step 2: connected to <b>{cfg.url.replace('https://', '')}</b>. Now make an account so your backup is private to you. First time? Tap Create account. After that, use Sign in.</p>
              <label className="field"><span>Email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoCapitalize="off" autoComplete="email" />
              </label>
              <label className="field"><span>Password</span>
                <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
              </label>
              <div className="sheet-actions">
                <button className="btn" disabled={busy || !email || pw.length < 6} onClick={() => act(async () => {
                  const u = await signUp(email, pw)
                  if (u) setUser(u); else setMsg('Account made. If Supabase emailed you a confirm link, tap it, then sign in here.')
                })}>Create account</button>
                <button className="btn primary" disabled={busy || !email || !pw} onClick={() => act(async () => setUser(await signIn(email, pw)))}>Sign in</button>
              </div>
              <button className="link-btn light" onClick={() => { setCloudConfig({ url: '', anon: '' }); setCfg(getCloudConfig()); setMsg('') }}>Change Supabase project</button>
            </>
          ) : (
            <>
              <p className="sheet-note">Signed in as <b>{user.email}</b>. Last backup: <b>{when(getCloudConfig().last)}</b>.</p>
              <label className="check-row">
                <input type="checkbox" checked={cfg.auto} onChange={(e) => { setCloudConfig({ auto: e.target.checked }); setCfg(getCloudConfig()) }} />
                Back up automatically after changes
              </label>
              <div className="sheet-actions">
                <button className="btn primary" disabled={busy} onClick={() => act(async () => { await backup({ items, outfits, calendar: cal }); setMsg('Backed up.'); setCfg(getCloudConfig()) })}>Back up now</button>
                <ConfirmButton confirmText="Tap again: replaces this phone's closet" onConfirm={() => act(async () => {
                  const snap = await restore(); await replaceAll(snap)
                  setMsg(`Restored ${snap.items?.length || 0} pieces and ${snap.outfits?.length || 0} outfits.`)
                })}>Restore</ConfirmButton>
              </div>
              <button className="link-btn light" onClick={() => act(async () => { await signOut(); setUser(null) })}>Sign out</button>
            </>
          )}
          {msg && <p className="sheet-note strong">{msg}</p>}
        </section>

        <section className="set-card">
          <h3 className="mini-head">Import pieces</h3>
          <p className="sheet-note">Add a closet pack (.json) that Claude made for you. Importing the same pack again updates those pieces instead of doubling them.</p>
          <label className="btn">Choose pack file
            <input type="file" accept=".json,application/json,text/plain" hidden onChange={importPack} />
          </label>
          {packMsg && <p className="sheet-note strong">{packMsg}</p>}
        </section>

        <p className="sheet-note">App version {(import.meta.env.VITE_BUILD || 'dev').slice(0, 7)}</p>
        {samples && (
          <ConfirmButton confirmText="Tap again to clear samples" onConfirm={() => { clearSamples(); onClose() }}>
            Clear sample pieces and outfits
          </ConfirmButton>
        )}
      </div>
    </Sheet>
  )
}

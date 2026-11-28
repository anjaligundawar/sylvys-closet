// Cloud backup with Supabase: one private JSON file per account in the "closet" storage bucket.
import { createClient } from '@supabase/supabase-js'

const get = (k) => { try { return localStorage.getItem(k) || '' } catch { return '' } }
const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { /* ignore */ } }

// Built-in project. Both values are public-safe (the publishable key only allows what the storage rules allow).
// GitHub repo variables VITE_SUPABASE_URL / VITE_SUPABASE_KEY override these.
const BUILT_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://kqsenwfurajfmedvgryz.supabase.co').trim().replace(/\/+$/, '')
const BUILT_KEY = (import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_nupuWSgAaAZmkNKuasdzbw_WMU_QajB').trim()
export const hasBuiltInProject = !!(BUILT_URL && BUILT_KEY)
export const getCloudConfig = () => ({
  url: get('sc-sb-url') || BUILT_URL,
  anon: get('sc-sb-anon') || BUILT_KEY,
  auto: get('sc-sb-auto') !== 'off',
  last: get('sc-sb-last'),
})
export function setCloudConfig({ url, anon, auto }) {
  if (url !== undefined) set('sc-sb-url', url.trim().replace(/\/+$/, ''))
  if (anon !== undefined) set('sc-sb-anon', anon.trim())
  if (auto !== undefined) set('sc-sb-auto', auto ? '' : 'off')
  client = null
}

let client = null
export function sb() {
  const { url, anon } = getCloudConfig()
  if (!url || !anon) return null
  if (!client) client = createClient(url, anon, { auth: { persistSession: true, storageKey: 'sc-auth', autoRefreshToken: true } })
  return client
}

export async function currentUser() {
  const c = sb()
  if (!c) return null
  const { data } = await c.auth.getSession()
  return data.session?.user || null
}

export async function signIn(email, password) {
  const c = sb()
  if (!c) throw new Error('Add your Supabase URL and key first.')
  const { data, error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}
export async function signUp(email, password) {
  const c = sb()
  if (!c) throw new Error('Add your Supabase URL and key first.')
  const { data, error } = await c.auth.signUp({ email, password })
  if (error) throw error
  return data.session ? data.user : null // null = confirm the email first
}
export async function signOut() { await sb()?.auth.signOut() }

const path = (uid) => `${uid}/closet.json`

export async function backup(snapshot) {
  const c = sb()
  const user = await currentUser()
  if (!c || !user) throw new Error('Sign in to back up.')
  const body = new Blob([JSON.stringify({ version: 1, savedAt: new Date().toISOString(), ...snapshot })], { type: 'application/json' })
  const { error } = await c.storage.from('closet').upload(path(user.id), body, { upsert: true, contentType: 'application/json', cacheControl: '0' })
  if (error) throw error
  const when = new Date().toISOString()
  set('sc-sb-last', when)
  return when
}

export async function restore() {
  const c = sb()
  const user = await currentUser()
  if (!c || !user) throw new Error('Sign in to restore.')
  const { data, error } = await c.storage.from('closet').download(path(user.id))
  if (error) throw new Error(/not found|404/i.test(error.message || '') ? 'No backup found for this account yet.' : error.message)
  return JSON.parse(await data.text())
}

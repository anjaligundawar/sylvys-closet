// Offline cache. App page: network first. Own files, fonts and the background-removal model: cache first.
// Everything else (Gemini, Supabase) always goes to the network.
const CACHE = 'sylvys-closet-v3'
const CACHEABLE = ['fonts.googleapis.com', 'fonts.gstatic.com', 'staticimgly.com']
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest', './icon-192.png'])))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))))
  self.clients.claim()
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => {
      const copy = r.clone(); caches.open(CACHE).then((c) => c.put('./', copy)); return r
    }).catch(() => caches.match('./')))
    return
  }
  const mine = url.origin === self.location.origin
  if (mine && url.pathname.includes('/packs/')) return // new clothing packs: always fresh from the network
  if (!mine && !CACHEABLE.some((h) => url.hostname.endsWith(h))) return
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
    return r
  })))
})

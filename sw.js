// Lienzo Mágico sin internet: guarda lo que abre la primera vez y después lo sirve desde el teléfono.
const CAJA = 'lienzo-v1'
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CAJA).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest'])))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CAJA).map((k) => caches.delete(k)))))
  self.clients.claim()
})
self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  // Primero la red (para recibir las versiones nuevas); sin internet, lo guardado.
  e.respondWith(
    fetch(r).then((resp) => {
      const copia = resp.clone()
      caches.open(CAJA).then((c) => c.put(r, copia))
      return resp
    }).catch(() => caches.match(r).then((m) => m || caches.match('./index.html')))
  )
})

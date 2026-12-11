// Service worker SIMS SD. Naikkan VERSI setiap kali index.html diganti.
const VERSI = 'sims-v2', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const CDN = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin && !CDN.includes(u.hostname)) return; // Apps Script selalu langsung ke jaringan
  const simpan = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(VERSI).then(c => c.put(r, cp)); } return res; };
  if (r.mode === 'navigate' || u.pathname.endsWith('/index.html') || u.pathname.endsWith('/')) { // aplikasi: jaringan dulu supaya versi terbaru langsung dipakai
    e.respondWith(fetch(r).then(simpan).catch(() => caches.match(r).then(h => h || caches.match('index.html')))); return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(simpan)));
});

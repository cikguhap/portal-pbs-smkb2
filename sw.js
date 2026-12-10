// Naikkan VERSI setiap kali index.html dikemas kini.
const VERSI = 'bilik-pbs-0.9.15';
const WAJIB = ['watak-bilik.js', 'jam-bilik.js', 'sembang-sm.js', './pengawal.js', './', 'index.html', 'identiti-bilik.js'];
const PILIHAN = ['manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable-512.png', 'apple-touch-icon.png', 'favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(async c => {
    await c.addAll(WAJIB);
    await Promise.all(PILIHAN.map(u => c.add(u).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bilik-pbs-') && k !== VERSI).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Apps Script, Google Sheet: terus ke rangkaian
  const rangkaianDahulu = req.mode === 'navigate' || url.pathname.endsWith('tetapan.js') || url.pathname.endsWith('index.html') || url.pathname.endsWith('identiti-bilik.js');
  if (rangkaianDahulu) {
    e.respondWith(fetch(req).then(r => {
      const salin = r.clone(); caches.open(VERSI).then(c => c.put(req, salin)); return r;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});

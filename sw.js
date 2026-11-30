// Service Worker (Muster wie beim Kalender): macht die App offline-fähig UND sorgt dafür, dass neue Versionen sofort kommen.
// Strategie "Netz zuerst": beim Öffnen wird immer zuerst nach der neuesten Datei gefragt (cache: 'no-cache').
// Ohne Netz (oder bei langsamem Netz, nach 3 s) kommt der Cache. Die Cache-Version setzt bump.sh bei jedem Update neu.
const CACHE = 'mybunny-20261130-1221';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'firebase-config.js',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'mood/frech.jpg', 'mood/kuschel.jpg', 'mood/schuechtern.jpg', 'mood/bad.jpg',
  'mood/hunger.jpg', 'mood/muede.jpg', 'mood/ueberrascht.jpg', 'mood/sauer.jpg', 'mood/happy.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Nur eigene Dateien; Firebase/Google-Anfragen gehen direkt ins Netz.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const network = fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()));
      if (!hit) return network;
      return Promise.race([network, new Promise((r) => setTimeout(() => r(hit), 3000))]);
    })
  );
});

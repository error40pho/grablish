// Grab Lish! offline helper. Change VERSION whenever the games are updated.
const VERSION = 'grablish-v68';
const FILES = ['./','index.html','truth-or-dare.html','pillow-talk.html','pictionary.html','30-seconds.html','heads-up.html',
  'chasers-and-fish.html','wink-murder.html','sardines.html','freeze-dance.html','kings-cup.html','shut-up.html','wild.html','fonts/ContrailOne-Regular.ttf','kings-cup-art.js','roster.js','sub.js','stats.js',
  'manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Show the saved copy straight away, and quietly fetch a fresh one for next time.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const saved = await cache.match(e.request, {ignoreSearch: true});
    const fresh = fetch(e.request).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(e.request, res.clone());
      return res;
    }).catch(() => saved || (e.request.mode === 'navigate' ? cache.match('index.html') : undefined));
    return saved || fresh;
  }));
});

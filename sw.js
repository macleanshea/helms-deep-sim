// Keeps the unit models on the device, so a second visit downloads none of them again and the game's
// models work with no connection. Only assets/game/ under the site passes through here (the site need not
// stand at the root of its host); everything else (the page, the code, the paintings) goes to the network
// as if this file did not exist, so a new version of the game is never held back by it.
//
// A model's file carries a hash of its contents in its name: once fetched it is good for ever, and is kept.
// The manifest, which names the files in use, is asked of the network each time and kept only as a fallback
// for when there is none; whenever a fresh one arrives, files it no longer names are dropped.
const CACHE = 'unit-models-v1', DIR = new URL('assets/game/', self.registration.scope).pathname, HASHED = /\.[0-9a-f]{10}\.(bin|webp)$/;

self.addEventListener('install', () => self.skipWaiting());
// a cache under an earlier version of the name is dropped here, so renaming CACHE to throw a bad one away leaves nothing behind
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('unit-models-') && k !== CACHE).map((k) => caches.delete(k)))).catch(() => {}).then(() => self.clients.claim())));

async function prune(cache, manifest) {
  const keep = new Set();
  for (const u of Object.values(manifest.units || {})) { if (u.pack) keep.add(DIR + u.pack); if (u.texture) keep.add(DIR + u.texture); }
  for (const p of [...Object.values(manifest.props || {}), ...Object.values(manifest.textures || {})]) if (p.file) keep.add(DIR + p.file); // (the fortress pieces and the patina are named by their contents too)
  for (const req of await cache.keys()) { const p = new URL(req.url).pathname; if (HASHED.test(p) && !keep.has(p)) await cache.delete(req); }
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(DIR)) return;
  // the cache is a help, never a condition: with storage blocked or full the request goes to the network as if there were none.
  // Only a whole answer is kept (a 206 cannot be), and the event is held open until the write is done.
  const open = () => caches.open(CACHE).catch(() => null);
  if (HASHED.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await open();
      const hit = cache && await cache.match(url.pathname).catch(() => null);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (cache && res.status === 200) e.waitUntil(cache.put(url.pathname, res.clone()).catch(() => {}));
      return res;
    })());
  } else if (url.pathname === DIR + 'manifest.json') {
    e.respondWith((async () => {
      const cache = await open();
      try {
        const res = await fetch(e.request);
        if (cache && res.status === 200) e.waitUntil(Promise.all([cache.put(url.pathname, res.clone()), res.clone().json().then((m) => prune(cache, m))]).catch(() => {}));
        return res;
      } catch (err) {
        const hit = cache && await cache.match(url.pathname).catch(() => null);
        if (hit) return hit;
        throw err;
      }
    })());
  }
});

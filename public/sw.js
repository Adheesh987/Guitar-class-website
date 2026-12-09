/* Guitar Academy app helper (service worker).
   Always tries the internet first, so students get the newest lessons and fixes.
   Keeps a copy of the pages so the app still opens with a weak or no connection.
   It never stores account data: logins, results and homework (Supabase) go straight to the internet. */
const CACHE = 'guitar-academy-v1', MAX = 220;
const SHELL = ['./', './index.html', './account.html', './app.html', './login.html', './install.html', './css/theme.css', './css/site.css', './css/hub.css', './css/fonts.css', './manifest.webmanifest', './icons/icon-192.png', './favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
async function trim(c) { const k = await c.keys(); for (let i = 0; i < k.length - MAX; i++) await c.delete(k[i]); }
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return; // Supabase, YouTube and audio streaming go straight to the network
  e.respondWith((async () => {
    try {
      const res = await fetch(r);
      if (res.ok && res.type === 'basic') { const c = await caches.open(CACHE); c.put(r, res.clone()).then(() => trim(c)).catch(() => {}); }
      return res;
    } catch (err) {
      const hit = await caches.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' ? (await caches.match('./account.html') || await caches.match('./index.html')) : null);
      return hit || new Response('You are offline. Connect to the internet and try again.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    }
  })());
});

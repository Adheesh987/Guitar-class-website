/* Guitar Academy app helper (service worker).
   Always tries the internet first, so students get the newest lessons and fixes.
   Keeps a copy of the pages so the app still opens with a weak or no connection.
   It never stores account data: logins, results and homework (Supabase) go straight to the internet. */
const CACHE = 'guitar-academy-v2', MAX = 220;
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

/* Notifications from the teacher (homework, marks, classes). Shown even when the app is closed. */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Guitar Academy', body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Guitar Academy';
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: d.tag || 'aga', renotify: true, data: { url: d.url || './app.html', id: d.id }, vibrate: [120, 60, 120] }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ type: 'aga-push', id: d.id })))
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || './app.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.focus(); return c.navigate ? c.navigate(url).catch(() => {}) : null; }
    return self.clients.openWindow(url);
  }));
});

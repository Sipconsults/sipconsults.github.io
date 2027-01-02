/* SipApp service worker: fast repeat visits, fresh daily content, works offline. */
const V = 'sipapp-v7';
const SHELL = ['/app/', '/offline.html', '/manifest.webmanifest', '/pwa.js', '/img/app/icon-192.png', '/img/app/icon-512.png', '/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const FRESH = /\/daily\/(feed\.xml|index\.html)?$|\/daily\/quiz\/|\/finance\/stocks\.json|\/finance\/fin\.js/;
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/googletagmanager|google-analytics|wa\.me|api\.whatsapp/.test(u.host)) return;
  const same = u.origin === self.location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (!same && !fonts) return;
  // Pages: network first so DailySip is always today's, cached copy when offline.
  if (r.mode === 'navigate' || (same && FRESH.test(u.pathname))) {
    e.respondWith(fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('/offline.html') : Response.error()))));
    return;
  }
  // Images, scripts, styles, fonts: instant from cache, refreshed in the background.
  e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => m);
    return m || net;
  })));
});

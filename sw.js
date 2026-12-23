// Keeps the page files for a fast start. It never keeps leave data.
const CACHE = 'leave-9182b05e';
try { self.window = self; importScripts('config.js'); } catch (e) { /* Without the address, the notification has a general text. */ }
const FILES = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('leave-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(e.request, c))); } return r; }).catch(() => caches.match(e.request).then(m => m || Response.error())));
});
// A notice: the message has no text, so the phone asks the server for it. A notification must always show.
self.addEventListener('push', e => e.waitUntil((async () => {
  let l = [];
  try {
    const s = await self.registration.pushManager.getSubscription(), stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
    l = (await (await fetch(self.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'pushText', endpoint: s ? s.endpoint : '' }), signal: stop.signal })).json()).items || []; clearTimeout(t);
  } catch (x) { /* No connection: show the general text. */ }
  if (!l.length) l = [{ title: 'New message from the company', text: 'Open the Leave app to read it.', id: 'general' }];
  for (const n of l) await self.registration.showNotification(n.title, { body: n.text, icon: 'icon-192.png', badge: 'icon-192.png', tag: n.id, renotify: true, requireInteraction: true });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });

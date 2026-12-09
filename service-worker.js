/* Thabit service worker: offline page + push notifications.
   Deliberately does NOT cache the app files, so updates always arrive immediately. */
const VERSION = 'thabit-sw-105';
const OFFLINE = 'offline.html';
/* same public (anon) values the dashboard already uses: needed only to report "delivered" / "clicked" */
const SB = 'https://vkfexceitwjmxncwceqb.supabase.co';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZrZmV4Y2VpdHdqbXhuY3djZXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMzY5MTEsImV4cCI6MjEwNTkxMjkxMX0.6ArXtykrZhdNInphpg_LQTIvULkpwnnlzHA3dKhrNoI';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll([OFFLINE, 'icons/icon-192.png'])).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* only page navigations: if the network is down show the offline page */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(OFFLINE))); return; }
  /* the app's own scripts and styles: always ask the server whether there is a newer copy, so a fix shows up on the next open */
  if (e.request.method === 'GET' && u.origin === location.origin && /\.(js|css|html|json)$/.test(u.pathname) && !u.pathname.endsWith('service-worker.js'))
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => fetch(e.request)));
});

/* tells Supabase what happened on this phone: 'delivered' | 'clicked' */
async function track(ev, nid) {
  try {
    const sub = await self.registration.pushManager.getSubscription(); if (!sub) return;
    await fetch(SB + '/rest/v1/rpc/push_event', {
      method: 'POST', keepalive: true,
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_endpoint: sub.endpoint, p_event: ev, p_nid: nid || null })
    });
  } catch (x) {}
}

/* push: { title, body, lang, nid, page }. One pile for updates and one for messages: a new one REPLACES the old one of its kind. */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const admin = d.page === 'admin', msg = d.page === 'messenger';
    /* iOS requires every push to show something, so when the app is open it still shows, just silently */
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).some(c => c.visibilityState === 'visible');
    const o = {
      body: d.body || '', tag: admin ? 'thabit-admin' : msg ? 'thabit-msg' : 'thabit', renotify: true,
      icon: 'icons/icon-192.png', badge: 'icons/badge-96.png',
      dir: d.lang && d.lang !== 'en' ? 'rtl' : 'ltr', lang: d.lang === 'en' ? 'en' : 'ar',
      silent: open, timestamp: Date.now(), data: { page: admin ? 'admin' : msg ? 'messenger' : 'feed', nid: d.nid || null }
    };
    if (!open) o.vibrate = [200, 100, 200];
    await self.registration.showNotification(d.title || 'Thabit', o);
    if (!admin) await track('delivered', d.nid);
  })());
});

/* tap: straight into the app, on the updates or on the messenger */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {};
  if (data.page === 'admin') {
    e.waitUntil((async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const panel = all.find(c => c.url.startsWith(self.registration.scope) && /\/adminpanel[^/]*\.html/.test(c.url));
      if (panel) { await panel.focus(); panel.postMessage({ type: 'thabit-open-admin-msg' }); } else await self.clients.openWindow(new URL('adminpanel.html#th-admin-msg', self.registration.scope).href);
    })());
    return;
  }
  const page = data.page === 'messenger' ? 'messenger' : 'feed';
  const target = new URL('home.html', self.registration.scope); target.hash = page === 'messenger' ? 'th-msg' : 'th-feed';
  e.waitUntil((async () => {
    const tracked = track('clicked', data.nid);
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = all.find(c => c.url.startsWith(self.registration.scope) && /\/home\.html/.test(c.url));
    if (app) { await app.focus(); app.postMessage({ type: 'thabit-open-page', page: page }); }
    else await self.clients.openWindow(target.href);
    await tracked;
  })());
});

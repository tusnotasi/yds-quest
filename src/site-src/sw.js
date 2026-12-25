// Everything the app needs is stored on the phone at install; the network is only used to look for a new version.
const V = '%V%', FILES = %FILES%;
addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await Promise.all(FILES.map(async f => { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); })); await skipWaiting(); })()));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V && k.startsWith('yds-')) await caches.delete(k); await clients.claim(); })()));
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return; e.respondWith((async () => { const c = await caches.open(V), hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); return hit || fetch(e.request); })()); });

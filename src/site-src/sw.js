// Everything the app needs is stored on the phone at install; the network is only used to look for a new version.
// Each file is listed with its sum. A new version takes over what it already has from the old one and fetches only what changed.
const V = '%V%', FILES = %FILES%;
const sum = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), mine = [V, ...(await caches.keys()).filter(k => k !== V && k.startsWith('yds-'))];
  await Promise.all(FILES.map(async ([f, h]) => {
    // kept from before: from the last version, or from a download of this one that was cut off
    for (const k of mine) { const old = await (await caches.open(k)).match(f); if (old && await sum(old.clone()) === h) return k === V ? 0 : c.put(f, old); }
    const r = await fetch(f, { cache: 'reload' }); if (!r.ok || await sum(r.clone()) !== h) throw new Error(f); // half a release: the version on the phone stays, and this is tried again
    await c.put(f, r);
  }));
  await skipWaiting();
})()));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V && k.startsWith('yds-')) await caches.delete(k); await clients.claim(); })()));
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return; e.respondWith((async () => { const c = await caches.open(V), hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); return hit || fetch(e.request); })()); });

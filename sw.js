// Everything the app needs is stored on the phone at install; the network is only used to look for a new version.
// Each file is listed with its sum. A new version takes over what it already has from the old one and fetches only what changed.
const V = 'yds-2b8a02c30d', FILES = [["./","78e4f2eb71890489"],["c/baglac.bin","25824eaa94a39db7"],["c/bank.bin","7171e26733f0ff6e"],["c/ceviri.bin","df6388d5278db3c8"],["c/dict.bin","f14bf3a867b6d405"],["c/examples.bin","d1051509c5cd7423"],["c/exams-m1.bin","cff4afc58a71fad1"],["c/exams-m11.bin","37a661b9c95ee543"],["c/exams-m12.bin","c3f1ebdde66ad155"],["c/exams-m13.bin","2d35ce5b53a5c36b"],["c/exams-m14.bin","acc462bb6efaff74"],["c/exams-m15.bin","09d0f133b84a5bdd"],["c/exams-m16.bin","88ae27b6d3121247"],["c/exams-m2.bin","8f0fe8d3badebdc5"],["c/exams-m3.bin","22371e42cb6f8a77"],["c/exams-m4.bin","fb4a9cd1b61b69ca"],["c/exams-m5.bin","902442e12bcb1a12"],["c/exams-m6.bin","891f655fced06ac8"],["c/exams.bin","2660e8ffd5dc54bb"],["c/guide.bin","92afbe9862d43659"],["c/hikaye.bin","6e65ebdcd5c78b23"],["c/patterns.bin","61e3be3ecb0384ef"],["c/words.bin","fc052cb47c827bd4"],["f/hanken-grotesk-latin-ext.woff2","19b66dd5a7d0e60a"],["f/hanken-grotesk-latin.woff2","e13f6c7aff2454d7"],["f/source-serif-4-latin.woff2","6855b4dacb2658e9"],["i/zirve-180.png","6e4a821968ecec52"],["i/zirve-192.png","35db756d655775da"],["i/zirve-512.png","84aa6223c891cf5e"],["manifest.webmanifest","cb97339a410fef4c"],["yds-takvimi.ics","468a0e9c79afd286"]];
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
